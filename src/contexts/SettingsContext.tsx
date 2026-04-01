import React, { createContext, useContext, useEffect, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';

export interface StoreSettings {
  storeName: string;
  whatsappNumber: string;
  primaryColor: string;
  bannerUrl: string;
  logoUrl: string;
  themeMode: 'premium' | 'simple';
  welcomeText: string;
}

const defaultSettings: StoreSettings = {
  storeName: 'Catálogo Digital',
  whatsappNumber: '5511999999999',
  primaryColor: '#000000',
  bannerUrl: 'https://picsum.photos/seed/banner/1920/600',
  logoUrl: 'https://picsum.photos/seed/logo/200/200',
  themeMode: 'premium',
  welcomeText: 'Bem-vindo ao nosso catálogo exclusivo.',
};

interface SettingsContextType {
  settings: StoreSettings;
  isLoading: boolean;
}

const SettingsContext = createContext<SettingsContextType>({
  settings: defaultSettings,
  isLoading: true,
});

export const useSettings = () => useContext(SettingsContext);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<StoreSettings>(defaultSettings);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const settingsRef = doc(db, 'settings', 'store_settings');
    const unsubscribe = onSnapshot(settingsRef, (docSnap) => {
      if (docSnap.exists()) {
        setSettings(docSnap.data() as StoreSettings);
      }
      setIsLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'settings/store_settings');
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return (
    <SettingsContext.Provider value={{ settings, isLoading }}>
      {children}
    </SettingsContext.Provider>
  );
};
