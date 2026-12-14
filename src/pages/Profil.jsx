import React, { useState, useEffect } from 'react';
import { useAuth } from '../services/AuthContext';
import api from '../api/axios';
import '../assets/styles/style-profil.css';
import BgProfil from '../assets/images/BgProfil.jpg';

const Profil = () => {
  const { user, updateUser } = useAuth();
  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.no_wa || user?.phone || '',
    alamat: user?.alamat || '',
    email: user?.email || '',
  });
  const [produkCount, setProdukCount] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchProfil = async () => {
    try {
      setLoading(true);
      const res = await api.get('/profil');
      if (res.data?.success && res.data?.data) {
        const profil = res.data.data;
        setFormData({
          name: profil.name || '',
          phone: profil.no_wa || profil.phone || '',
          alamat: profil.alamat || '',
          email: profil.email || '',
        });
        if (typeof profil.produk_count !== 'undefined') {
          setProdukCount(profil.produk_count);
        }
        localStorage.setItem('user', JSON.stringify(profil));
      }
    } catch (error) {
      console.error('Gagal memuat data profil:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfil();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleCancel = () => {
    setIsEditing(false);
    fetchProfil();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    const result = await updateUser({
      name: formData.name,
      phone: formData.phone,
      alamat: formData.alamat,
    });

    setSaving(false);

    if (result.success) {
      alert('Profil berhasil diperbarui!');
      setIsEditing(false);
      fetchProfil();
    } else {
      alert(result.message || 'Gagal memperbarui profil.');
    }
  };

  return (
    <div className="profil-page">
      <div className="hero-overlay">
        <img src={BgProfil} alt="Agricultural field" className="hero-img" />
        <div className="hero-dark-filter"></div>
      </div>

      <header className="page-header">
        <div className="container">
          <h1>Profil Pengguna</h1>
          <p>Kelola informasi akun Anda di sini.</p>
        </div>
      </header>

      <div className="container profil-container-card">
        <div className="profil-card-box">
          <div className="profil-card-header">
            <div className="profil-card-avatar">
              {(formData.name || user?.name || 'A').charAt(0).toUpperCase()}
            </div>
            <h2>Data Akun</h2>
            {produkCount !== null && (
              <small style={{ color: '#2e7d32', fontWeight: 600 }}>
                Total Produk Terdaftar: {produkCount} Komoditas
              </small>
            )}
          </div>

          {loading ? (
            <p style={{ textAlign: 'center', color: '#666' }}>Memuat data profil...</p>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="profil-form-group">
                <label>Nama Lengkap</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  disabled={!isEditing}
                  className={`profil-input ${isEditing ? 'is-editing' : ''}`}
                  required
                />
              </div>

              <div className="profil-form-group">
                <label>Nomor WhatsApp</label>
                <input
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  disabled={!isEditing}
                  className={`profil-input ${isEditing ? 'is-editing' : ''}`}
                  required
                />
              </div>

              <div className="profil-form-group">
                <label>Alamat</label>
                <input
                  type="text"
                  name="alamat"
                  value={formData.alamat}
                  onChange={handleChange}
                  disabled={!isEditing}
                  className={`profil-input ${isEditing ? 'is-editing' : ''}`}
                  placeholder="Contoh: Bandung, Jawa Barat"
                />
              </div>

              <div className="profil-form-group profil-form-group-last">
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  disabled
                  className="profil-input"
                />
                <small>Email tidak dapat diubah.</small>
              </div>

              {isEditing ? (
                <div className="profil-btn-group">
                  <button type="submit" className="profil-btn profil-btn-save" disabled={saving}>
                    {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
                  </button>
                  <button
                    type="button"
                    className="profil-btn profil-btn-cancel"
                    onClick={handleCancel}
                    disabled={saving}
                  >
                    Batal
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="profil-btn profil-btn-edit"
                  onClick={() => setIsEditing(true)}
                >
                  Edit Profil
                </button>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profil;