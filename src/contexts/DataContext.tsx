import React, { createContext, useContext, useEffect, useState } from 'react';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { collection, doc, onSnapshot, setDoc, deleteDoc, updateDoc, getDoc } from 'firebase/firestore';
import { useAuth } from './AuthContext';

export interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
  image1: string;
  image2: string;
  videoUrl: string;
  categoryId: string;
  isFeatured: boolean;
  isPromotion: boolean;
  createdAt: number;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  order: number;
}

export interface StoreSettings {
  storeName: string;
  whatsappNumber: string;
  email: string;
  address: string;
  primaryColor: string;
  bannerUrl: string;
  logoUrl: string;
  themeMode: 'premium' | 'simple';
  welcomeText: string;
}

export interface Coupon {
  id: string;
  code: string;
  type: 'percentage' | 'fixed';
  value: number;
  active: boolean;
  createdAt: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

const defaultSettings: StoreSettings = {
  storeName: 'Catálogo Digital',
  whatsappNumber: '5511999999999',
  email: '',
  address: '',
  primaryColor: '#000000',
  bannerUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=1920&auto=format&fit=crop',
  logoUrl: '',
  themeMode: 'premium',
  welcomeText: 'Nova Coleção Exclusiva',
};

interface DataContextType {
  products: Product[];
  categories: Category[];
  settings: StoreSettings;
  coupons: Coupon[];
  cart: CartItem[];
  addProduct: (p: Omit<Product, 'id' | 'createdAt'>) => Promise<void>;
  updateProduct: (id: string, p: Partial<Product>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  addCategory: (c: Omit<Category, 'id'>) => Promise<void>;
  updateCategory: (id: string, c: Partial<Category>) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  addCoupon: (c: Omit<Coupon, 'id' | 'createdAt'>) => Promise<void>;
  updateCoupon: (id: string, c: Partial<Coupon>) => Promise<void>;
  deleteCoupon: (id: string) => Promise<void>;
  validateCoupon: (code: string) => Promise<Coupon | null>;
  updateSettings: (s: StoreSettings) => Promise<void>;
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
}

const DataContext = createContext<DataContextType | null>(null);

export const useData = () => {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within DataProvider');
  return ctx;
};

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isLoaded: isAuthLoaded, isAuthenticated } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [settings, setSettings] = useState<StoreSettings>(defaultSettings);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (!isAuthLoaded) return;

    const savedCart = localStorage.getItem('catalog_cart');
    if (savedCart) setCart(JSON.parse(savedCart));

    const unsubProducts = onSnapshot(collection(db, 'products'), (snapshot) => {
      setProducts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product)));
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'products'));

    const unsubCategories = onSnapshot(collection(db, 'categories'), (snapshot) => {
      setCategories(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Category)));
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'categories'));

    const unsubSettings = onSnapshot(doc(db, 'settings', 'global'), (docSnap) => {
      if (docSnap.exists()) {
        setSettings(docSnap.data() as StoreSettings);
      } else {
        // Create default settings if they don't exist
        setDoc(doc(db, 'settings', 'global'), defaultSettings).catch(e => console.error(e));
      }
    }, (error) => handleFirestoreError(error, OperationType.GET, 'settings/global'));

    let unsubCoupons: () => void = () => {};
    if (isAuthenticated) {
      unsubCoupons = onSnapshot(collection(db, 'coupons'), (snapshot) => {
        setCoupons(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Coupon)));
      }, (error) => handleFirestoreError(error, OperationType.LIST, 'coupons'));
    }

    setIsLoaded(true);

    return () => {
      unsubProducts();
      unsubCategories();
      unsubSettings();
      unsubCoupons();
    };
  }, [isAuthLoaded, isAuthenticated]);

  const saveCart = (newCart: CartItem[]) => {
    setCart(newCart);
    localStorage.setItem('catalog_cart', JSON.stringify(newCart));
  };

  const addProduct = async (p: Omit<Product, 'id' | 'createdAt'>) => {
    const id = Date.now().toString();
    const newProduct: Product = { ...p, id, createdAt: Date.now() };
    try {
      await setDoc(doc(db, 'products', id), newProduct);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `products/${id}`);
    }
  };

  const updateProduct = async (id: string, p: Partial<Product>) => {
    try {
      await updateDoc(doc(db, 'products', id), p);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `products/${id}`);
    }
  };

  const deleteProduct = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'products', id));
      saveCart(cart.filter(item => item.product.id !== id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `products/${id}`);
    }
  };

  const addCategory = async (c: Omit<Category, 'id'>) => {
    const id = Date.now().toString();
    try {
      await setDoc(doc(db, 'categories', id), { ...c, id });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `categories/${id}`);
    }
  };

  const updateCategory = async (id: string, c: Partial<Category>) => {
    try {
      await updateDoc(doc(db, 'categories', id), c);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `categories/${id}`);
    }
  };

  const deleteCategory = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'categories', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `categories/${id}`);
    }
  };

  const addCoupon = async (c: Omit<Coupon, 'id' | 'createdAt'>) => {
    const id = c.code.toUpperCase(); // Use code as ID for easy validation
    const newCoupon: Coupon = { ...c, id, code: id, createdAt: Date.now() };
    try {
      await setDoc(doc(db, 'coupons', id), newCoupon);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `coupons/${id}`);
    }
  };

  const updateCoupon = async (id: string, c: Partial<Coupon>) => {
    try {
      await updateDoc(doc(db, 'coupons', id), c);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `coupons/${id}`);
    }
  };

  const deleteCoupon = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'coupons', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `coupons/${id}`);
    }
  };

  const validateCoupon = async (code: string): Promise<Coupon | null> => {
    try {
      const docRef = doc(db, 'coupons', code.toUpperCase().trim());
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() } as Coupon;
      }
      return null;
    } catch (error) {
      console.error("Error validating coupon:", error);
      return null;
    }
  };

  const updateSettings = async (s: StoreSettings) => {
    try {
      await setDoc(doc(db, 'settings', 'global'), s);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'settings/global');
    }
  };

  const addToCart = (product: Product) => {
    const existingItem = cart.find(item => item.product.id === product.id);
    if (existingItem) {
      saveCart(cart.map(item => 
        item.product.id === product.id 
          ? { ...item, quantity: item.quantity + 1 } 
          : item
      ));
    } else {
      saveCart([...cart, { product, quantity: 1 }]);
    }
  };

  const removeFromCart = (productId: string) => {
    saveCart(cart.filter(item => item.product.id !== productId));
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    saveCart(cart.map(item => 
      item.product.id === productId ? { ...item, quantity } : item
    ));
  };

  const clearCart = () => {
    saveCart([]);
  };

  if (!isLoaded || !isAuthLoaded) return null;

  return (
    <DataContext.Provider value={{
      products, categories, settings, coupons, cart,
      addProduct, updateProduct, deleteProduct,
      addCategory, updateCategory, deleteCategory,
      addCoupon, updateCoupon, deleteCoupon, validateCoupon,
      updateSettings, addToCart, removeFromCart, updateCartQuantity, clearCart
    }}>
      {children}
    </DataContext.Provider>
  );
};
