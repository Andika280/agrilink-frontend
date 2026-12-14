import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';

const ProductContext = createContext();

export const useProducts = () => useContext(ProductContext);

export const ProductProvider = ({ children }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);

  const mapFromAPI = (item) => ({
    id: item.id,
    user_id: Number(item.user_id || item.petani_id || item.petani?.id || 0),
    title: item.nama_produk || item.name || '',
    desc: item.deskripsi || item.description || '',
    img: item.foto_url || item.image || 'https://placehold.co/400x240?text=Hasil+Panen',
    price: Number(item.harga ?? item.price ?? 0),
    stock: Number(item.stok ?? item.stock ?? 0),
    category: item.kategori || item.category || 'Sayuran',
    farmerName: item.petani?.name || item.farmer_name || 'Petani Agrilink',
    farmerPhone: item.petani?.no_wa || item.petani?.phone || item.farmer_phone || '6281234567890',
    farmerAddress: item.petani?.alamat || '-',
    createdAt: item.created_at
      ? new Date(item.created_at).toLocaleDateString('id-ID')
      : '-'
  });

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await api.get('/produk');
      const rawList = Array.isArray(res.data?.data)
        ? res.data.data
        : Array.isArray(res.data)
          ? res.data
          : [];
      setProducts(rawList.map(mapFromAPI));
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const availableProducts = products.filter((product) => {
    const isAvailable = Number(product.stock) > 0;
    const matchesSearch = (product.title || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === 'all' || product.category === activeCategory;
    return isAvailable && matchesSearch && matchesCategory;
  });

  const addProduct = async (formData) => {
    try {
      const res = await api.post('/produk', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.status === 200 || res.status === 201) {
        await fetchProducts();
        return true;
      }
    } catch (error) {
      console.error('Error adding product:', error);
      alert(error.response?.data?.message || 'Gagal menambahkan produk.');
    }
    return false;
  };

  const updateProduct = async (id, formData) => {
    try {
      formData.append('_method', 'PUT');
      const res = await api.post(`/produk/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.status === 200) {
        await fetchProducts();
        return true;
      }
    } catch (error) {
      console.error('Error updating product:', error);
      alert(error.response?.data?.message || 'Gagal memperbarui produk.');
    }
    return false;
  };

  const deleteProduct = async (id) => {
    try {
      const res = await api.delete(`/produk/${id}`);
      if (res.status === 200 || res.status === 204) {
        await fetchProducts();
        return true;
      }
    } catch (error) {
      console.error('Error deleting product:', error);
      alert(error.response?.data?.message || 'Gagal menghapus produk.');
    }
    return false;
  };

  const openDetail = (product) => {
    setSelectedProduct(product);
  };

  const closeModals = () => {
    setSelectedProduct(null);
  };

  return (
    <ProductContext.Provider
      value={{
        products: availableProducts,
        allProducts: products,
        loading,
        activeCategory,
        setActiveCategory,
        searchQuery,
        setSearchQuery,
        selectedProduct,
        openDetail,
        closeModals,
        addProduct,
        updateProduct,
        deleteProduct,
        refreshProducts: fetchProducts
      }}
    >
      {children}
    </ProductContext.Provider>
  );
};
