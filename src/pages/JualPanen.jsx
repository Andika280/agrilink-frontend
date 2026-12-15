import React, { useState, useEffect, useMemo } from 'react';
import api from '../api/axios';
import { useAuth } from '../services/AuthContext';
import { useProducts } from '../services/ProductContext';
import '../assets/styles/beranda.css';

const FALLBACK_IMG = 'https://placehold.co/400x240?text=Hasil+Panen';

const JualPanen = () => {
  const { user } = useAuth();
  const { refreshProducts } = useProducts();

  const [myProducts, setMyProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);

  const mapProduct = (item) => ({
    id: item.id,
    user_id: Number(item.user_id || 0),
    title: item.nama_produk || '',
    category: item.kategori || 'Sayuran',
    price: Number(item.harga ?? 0),
    stock: Number(item.stok ?? 0),
    desc: item.deskripsi || '',
    img: item.foto_url || FALLBACK_IMG,
    createdAt: item.created_at
      ? new Date(item.created_at).toLocaleDateString('id-ID')
      : '-',
  });

  const fetchMyProducts = async () => {
    try {
      setLoading(true);
      const res = await api.get('/petani/produk');
      const rawList = Array.isArray(res.data?.data) ? res.data.data : [];
      setMyProducts(rawList.map(mapProduct));
    } catch (error) {
      console.error('Gagal mengambil daftar produk panen:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyProducts();
  }, []);

  const stats = useMemo(() => {
    const total = myProducts.length;
    const available = myProducts.filter((p) => p.stock > 0).length;
    const unavailable = total - available;
    const totalStock = myProducts.reduce((acc, p) => acc + Number(p.stock), 0);
    return { total, available, unavailable, totalStock };
  }, [myProducts]);

  const handleOpenModal = (product = null) => {
    setEditingProduct(product);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingProduct(null);
  };

  const handleOpenConfirm = (product) => {
    setProductToDelete(product);
    setIsConfirmOpen(true);
  };

  const handleCloseConfirm = () => {
    setIsConfirmOpen(false);
    setProductToDelete(null);
  };

  const getErrorMessage = (error, fallback) => {
    const errors = error.response?.data?.errors;
    if (errors) {
      const firstKey = Object.keys(errors)[0];
      if (firstKey && Array.isArray(errors[firstKey])) {
        return errors[firstKey][0];
      }
    }
    return error.response?.data?.message || fallback;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    const formData = new FormData(e.target);
    const apiData = new FormData();

    apiData.append('nama_produk', formData.get('pName'));
    apiData.append('kategori', formData.get('pCategory'));
    apiData.append('harga', formData.get('pPrice'));
    apiData.append('stok', formData.get('pStock'));

    const deskripsi = formData.get('pDesc');
    if (deskripsi && deskripsi.trim() !== '') {
      apiData.append('deskripsi', deskripsi.trim());
    }

    const file = formData.get('pPhoto');
    if (file && file.size > 0) {
      apiData.append('foto', file);
    }

    try {
      if (editingProduct) {
        const res = await api.post(`/petani/produk/${editingProduct.id}`, apiData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        if (res.data?.success) {
          alert(res.data?.message || 'Produk panen berhasil diperbarui!');
        }
      } else {
        const res = await api.post('/petani/produk', apiData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        if (res.data?.success) {
          alert(res.data?.message || 'Produk panen berhasil ditambahkan!');
        }
      }

      await fetchMyProducts();
      if (refreshProducts) {
        await refreshProducts();
      }
      handleCloseModal();
    } catch (error) {
      console.error('Gagal menyimpan produk panen:', error);
      alert(getErrorMessage(error, 'Gagal menyimpan produk panen.'));
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!productToDelete) return;
    setSubmitting(true);

    try {
      const res = await api.delete(`/petani/produk/${productToDelete.id}`);
      if (res.data?.success) {
        alert(res.data?.message || 'Produk panen berhasil dihapus!');
      }
      await fetchMyProducts();
      if (refreshProducts) {
        await refreshProducts();
      }
      handleCloseConfirm();
    } catch (error) {
      console.error('Gagal menghapus produk panen:', error);
      alert(getErrorMessage(error, 'Gagal menghapus produk panen.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="marketplace-page">
      <header className="page-header" style={{ background: 'linear-gradient(135deg, #1b5e20 0%, #2e7d32 100%)' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1>Dashboard Petani</h1>
            <p>Halo {user?.name}, kelola dan pasarkan hasil panen Anda secara langsung di sistem.</p>
          </div>

          <button className="btn-sell" onClick={() => handleOpenModal()}>
            <i className="bi bi-plus-lg"></i> Tambah Produk
          </button>
        </div>
      </header>

      <div className="container">
        <div className="dashboard-stats">
          <div className="stat-card-main">
            <h4>Total Produk</h4>
            <div className="value">{stats.total}</div>
          </div>
          <div className="stat-card-main" style={{ borderLeftColor: '#4caf50' }}>
            <h4>Produk Tersedia</h4>
            <div className="value">{stats.available}</div>
          </div>
          <div className="stat-card-main" style={{ borderLeftColor: '#d32f2f' }}>
            <h4>Stok Habis</h4>
            <div className="value">{stats.unavailable}</div>
          </div>
          <div className="stat-card-main" style={{ borderLeftColor: '#ff9800' }}>
            <h4>Total Stok</h4>
            <div className="value">
              {stats.totalStock.toLocaleString('id-ID')} <small style={{ fontSize: '1rem' }}>kg</small>
            </div>
          </div>
        </div>

        <div className="table-container">
          <table className="manage-table">
            <thead>
              <tr>
                <th>Produk</th>
                <th>Kategori</th>
                <th>Harga / kg</th>
                <th>Stok</th>
                <th>Tgl Posting</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '3rem' }}>
                    Memuat data hasil panen...
                  </td>
                </tr>
              ) : myProducts.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '3rem' }}>
                    <i
                      className="bi bi-inbox"
                      style={{ fontSize: '2rem', display: 'block', marginBottom: '1rem', opacity: 0.3 }}
                    ></i>
                    Belum ada produk yang diposting.
                  </td>
                </tr>
              ) : (
                myProducts.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <div className="product-cell">
                        <img src={product.img} alt={product.title} className="product-thumb" />
                        <span className="product-name">{product.title}</span>
                      </div>
                    </td>
                    <td>
                      <span className="badge-cat">{product.category}</span>
                    </td>
                    <td>
                      <strong>Rp {product.price.toLocaleString('id-ID')}</strong>
                    </td>
                    <td>{product.stock} kg</td>
                    <td style={{ fontSize: '0.85rem', color: '#666' }}>{product.createdAt}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button
                          className="btn btn-edit"
                          onClick={() => handleOpenModal(product)}
                          title="Edit"
                        >
                          <i className="bi bi-pencil"></i>
                        </button>
                        <button
                          className="btn btn-delete"
                          onClick={() => handleOpenConfirm(product)}
                          title="Hapus"
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Tambah / Edit Produk Panen */}
      {isModalOpen && (
        <div className="modal-overlay active" onClick={handleCloseModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="close-btn" onClick={handleCloseModal}>
              &times;
            </button>
            <h2>{editingProduct ? 'Edit Hasil Panen' : 'Jual Hasil Panen'}</h2>
            <form onSubmit={handleSubmit} className="upload-form">
              <div className="form-group">
                <label>Nama Produk</label>
                <input
                  type="text"
                  name="pName"
                  defaultValue={editingProduct?.title}
                  placeholder="Contoh: Beras Cianjur Premium"
                  required
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Kategori</label>
                  <select name="pCategory" defaultValue={editingProduct?.category || 'Beras & Palawija'}>
                    <option value="Beras & Palawija">Beras & Palawija</option>
                    <option value="Sayuran">Sayuran</option>
                    <option value="Buah-buahan">Buah-buahan</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Harga (Rp / kg)</label>
                  <input
                    type="number"
                    name="pPrice"
                    min="0"
                    defaultValue={editingProduct?.price}
                    placeholder="14000"
                    required
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Stok saat ini (kg)</label>
                  <input
                    type="number"
                    name="pStock"
                    min="0"
                    defaultValue={editingProduct?.stock}
                    placeholder="100"
                    required
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Deskripsi</label>
                <textarea
                  name="pDesc"
                  rows="3"
                  defaultValue={editingProduct?.desc}
                  placeholder="Jelaskan kualitas, asal panen, atau kondisi produk..."
                ></textarea>
              </div>
              <div className="form-group">
                <label>Foto Produk {editingProduct && '(Kosongkan jika tidak ingin mengubah)'}</label>
                <input type="file" name="pPhoto" accept="image/jpeg,image/png,image/webp" />
              </div>
              <button type="submit" className="btn btn-primary submit-btn" disabled={submitting}>
                {submitting
                  ? 'Menyimpan...'
                  : editingProduct
                    ? 'Simpan Perubahan'
                    : 'Posting Sekarang'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Hapus */}
      {isConfirmOpen && (
        <div className="modal-overlay active" onClick={handleCloseConfirm}>
          <div
            className="modal-content confirmation-modal"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: '400px', textAlign: 'center' }}
          >
            <div style={{ fontSize: '3rem', color: '#c62828', marginBottom: '1rem' }}>
              <i className="bi bi-exclamation-triangle"></i>
            </div>
            <h2 style={{ marginBottom: '0.5rem' }}>Konfirmasi Hapus</h2>
            <p style={{ color: '#666', marginBottom: '2rem' }}>
              Yakin ingin menghapus produk <strong>{productToDelete?.title}</strong> ini? Tindakan ini tidak dapat dibatalkan.
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
              <button
                className="btn"
                onClick={handleCloseConfirm}
                style={{ background: '#e0e0e0', color: '#333', padding: '0.75rem 1.5rem', borderRadius: '8px' }}
                disabled={submitting}
              >
                Batal
              </button>
              <button
                className="btn"
                onClick={confirmDelete}
                style={{ background: '#c62828', color: '#fff', padding: '0.75rem 1.5rem', borderRadius: '8px' }}
                disabled={submitting}
              >
                {submitting ? 'Menghapus...' : 'Hapus Produk'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default JualPanen;