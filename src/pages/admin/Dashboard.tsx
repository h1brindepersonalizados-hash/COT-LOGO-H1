import React from 'react';
import { useData } from '../../contexts/DataContext';
import { Package, Tags, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Dashboard: React.FC = () => {
  const { products, categories } = useData();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Visão Geral</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
          <div className="p-3 rounded-full bg-indigo-100 text-indigo-600 mr-4">
            <Package className="h-8 w-8" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Total de Produtos</p>
            <p className="text-3xl font-bold text-gray-900">{products.length}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
          <div className="p-3 rounded-full bg-green-100 text-green-600 mr-4">
            <Tags className="h-8 w-8" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Categorias</p>
            <p className="text-3xl font-bold text-gray-900">{categories.length}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500 mb-2">Ver Catálogo</p>
            <Link to="/" target="_blank" className="inline-flex items-center text-sm font-medium text-indigo-600 hover:text-indigo-500">
              Abrir loja <Eye className="ml-1 h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
