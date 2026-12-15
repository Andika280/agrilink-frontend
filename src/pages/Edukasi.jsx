import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from '../services/AuthContext';
import '../assets/styles/beranda.css';
import '../assets/styles/style-edukasi.css';
import PocImg from '../assets/images/poc.jpeg';
import HamaImg from '../assets/images/Manajemen-hama.jpeg';
import BgEdukasi from '../assets/images/BgEdukasi.jpg';

const CATEGORIES = ['Semua', 'Teknik Tanam', 'Hama', 'Bisnis'];

const getTagClass = (kategori) => {
  switch (kategori) {
    case 'Teknik Tanam':
      return 'bg-green';
    case 'Hama':
      return 'bg-red';
    case 'Bisnis':
      return 'bg-blue';
    default:
      return 'bg-yellow';
  }
};

const getDefaultThumbnail = (kategori) => {
  if (kategori === 'Hama') return HamaImg;
  return PocImg;
};

const Edukasi = () => {
  const { user } = useAuth();

  const [edukasiList, setEdukasiList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');

  const [selectedEdukasi, setSelectedEdukasi] = useState(null);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingEdukasi, setEditingEdukasi] = useState(null);

  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [edukasiToDelete, setEdukasiToDelete] = useState(null);

  const mapEdukasi = (item) => ({
    id: item.id,
    user_id: item.user_id,
    judul: item.judul || '',
    kategori: item.kategori || 'Teknik Tanam',
    ringkasan: item.ringkasan || '',
    konten: item.konten || '',
    penulis: item.penulis || 'Tim Agrilink ID',
    sumber: item.sumber || '',
    video_url: item.video_url || '',
    foto_url: item.foto_url || getDefaultThumbnail(item.kategori),
    createdAt: item.created_at
      ? new Date(item.created_at).toLocaleDateString('id-ID')
      : '-',
  });

  const fetchEdukasi = async () => {
    try {
      setLoading(true);
      const res = await api.get('/edukasi');
      const rawList = Array.isArray(res.data?.data) ? res.data.data : [];
      setEdukasiList(rawList.map(mapEdukasi));
    } catch (error) {
      console.error('Gagal mengambil daftar materi edukasi:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEdukasi();
  }, []);

  const filteredEdukasi = edukasiList.filter((item) => {
    const cocokKategori =
      selectedCategory === 'Semua' || item.kategori === selectedCategory;
    const cocokSearch = item.judul
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    return cocokKategori && cocokSearch;
  });

  const handleOpenDetail = async (item) => {
    setSelectedEdukasi(item);
    try {
      const res = await api.get(`/edukasi/${item.id}`);
      if (res.data?.success && res.data?.data) {
        setSelectedEdukasi(mapEdukasi(res.data.data));
      }
    } catch (error) {
      console.error('Gagal memuat detail edukasi:', error);
    }
  };

  const handleCloseDetail = () => {
    setSelectedEdukasi(null);
  };

  const handleOpenFormModal = (item = null) => {
    setEditingEdukasi(item);
    setIsFormModalOpen(true);
  };

  const handleCloseFormModal = () => {
    setIsFormModalOpen(false);
    setEditingEdukasi(null);
  };

  const handleOpenConfirm = (item) => {
    setEdukasiToDelete(item);
    setIsConfirmOpen(true);
  };

  const handleCloseConfirm = () => {
    setIsConfirmOpen(false);
    setEdukasiToDelete(null);
  };

  const getErrorMessage = (error, fallback) => {
    if (error.response?.status === 401) {
      return 'Sesi login tidak valid atau sudah habis. Silakan logout lalu login ulang.';
    }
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

    const token = localStorage.getItem('token');
    if (!token) {
      alert('Token autentikasi tidak ditemukan. Silakan logout dan login kembali.');
      return;
    }

    setSubmitting(true);

    const formData = new FormData(e.target);
    const apiData = new FormData();

    apiData.append('judul', formData.get('judul'));
    apiData.append('kategori', formData.get('kategori'));
    apiData.append('konten', formData.get('konten'));

    const ringkasan = formData.get('ringkasan');
    if (ringkasan && ringkasan.trim() !== '') {
      apiData.append('ringkasan', ringkasan.trim());
    }

    const penulis = formData.get('penulis');
    if (penulis && penulis.trim() !== '') {
      apiData.append('penulis', penulis.trim());
    }

    const sumber = formData.get('sumber');
    if (sumber && sumber.trim() !== '') {
      apiData.append('sumber', sumber.trim());
    }

    const videoUrl = formData.get('video_url');
    if (videoUrl && videoUrl.trim() !== '') {
      apiData.append('video_url', videoUrl.trim());
    }

    const file = formData.get('foto');
    if (file && file.size > 0) {
      apiData.append('foto', file);
    }

    try {
      if (editingEdukasi) {
        const res = await api.post(`/edukasi/${editingEdukasi.id}`, apiData);
        if (res.data?.success) {
          alert(res.data?.message || 'Materi edukasi berhasil diperbarui!');
        }
      } else {
        const res = await api.post('/edukasi', apiData);
        if (res.data?.success) {
          alert(res.data?.message || 'Materi edukasi berhasil ditambahkan!');
        }
      }

      await fetchEdukasi();
      handleCloseFormModal();
    } catch (error) {
      console.error('Gagal menyimpan materi edukasi:', error);
      alert(getErrorMessage(error, 'Gagal menyimpan materi edukasi.'));
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!edukasiToDelete) return;
    setSubmitting(true);

    try {
      const res = await api.delete(`/edukasi/${edukasiToDelete.id}`);
      if (res.data?.success) {
        alert(res.data?.message || 'Materi edukasi berhasil dihapus!');
      }
      await fetchEdukasi();
      handleCloseConfirm();
    } catch (error) {
      console.error('Gagal menghapus materi edukasi:', error);
      alert(getErrorMessage(error, 'Gagal menghapus materi edukasi.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="edukasi-page">
      <div className="edukasi-overlay">
        <img
          src={BgEdukasi}
          alt="Edukasi Background"
          className="edukasi-bg-img"
        />
      </div>

      <div className="edukasi-container container">
        <header
          className="page-header"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem',
          }}
        >
          <div>
            <h1>Pusat Video Edukasi</h1>
            <p>
              Pelajari teknik terbaru dan manajemen bisnis pertanian secara gratis.
            </p>
          </div>

          {user?.role === 'admin' && (
            <button className="btn-sell" onClick={() => handleOpenFormModal()}>
              <i className="bi bi-plus-lg"></i> Tambah Edukasi
            </button>
          )}
        </header>

        <div className="edukasi-content">
          <div className="controls-section">
            <div className="search-box">
              <i className="bi bi-search"></i>
              <input
                type="text"
                placeholder="Cari video: pupuk, hama tikus, irigasi..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="category-filters">
              {CATEGORIES.map((category) => (
                <button
                  key={category}
                  className={selectedCategory === category ? 'active' : ''}
                  onClick={() => setSelectedCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          <div className="video-grid">
            {loading ? (
              <div className="no-products">
                <p>Memuat materi edukasi...</p>
              </div>
            ) : filteredEdukasi.length === 0 ? (
              <div className="no-products">
                <i className="bi bi-journal-text"></i>
                <p>Materi edukasi tidak ditemukan.</p>
              </div>
            ) : (
              filteredEdukasi.map((item) => (
                <div className="card video-card" key={item.id}>
                  <div
                    className="img-wrapper"
                    style={{ cursor: 'pointer' }}
                    onClick={() => handleOpenDetail(item)}
                  >
                    <img
                      src={item.foto_url}
                      alt={item.judul}
                      className="card-img"
                    />

                    <span className={`video-tag ${getTagClass(item.kategori)}`}>
                      {item.kategori}
                    </span>

                    <div className="play-overlay">
                      <i className="bi bi-play-circle-fill"></i>
                    </div>
                  </div>

                  <div className="card-body">
                    <h3 className="card-title">{item.judul}</h3>

                    <p className="card-desc">
                      {item.ringkasan ||
                        (item.konten.length > 120
                          ? `${item.konten.slice(0, 120)}...`
                          : item.konten)}
                    </p>

                    <div className="video-footer">
                      <span className="duration">
                        <i className="bi bi-person"></i> {item.penulis}
                      </span>

                      <div
                        style={{
                          display: 'flex',
                          gap: '0.5rem',
                          alignItems: 'center',
                        }}
                      >
                        {item.video_url ? (
                          <button
                            className="btn btn-primary btn-sm"
                            onClick={() =>
                              window.open(
                                item.video_url,
                                '_blank',
                                'noopener,noreferrer'
                              )
                            }
                          >
                            Tonton Sekarang
                          </button>
                        ) : (
                          <button
                            className="btn btn-primary btn-sm"
                            onClick={() => handleOpenDetail(item)}
                          >
                            Baca Materi
                          </button>
                        )}

                        {user?.role === 'admin' && (
                          <>
                            <button
                              className="btn btn-edit btn-sm"
                              onClick={() => handleOpenFormModal(item)}
                              title="Edit Materi"
                            >
                              <i className="bi bi-pencil"></i>
                            </button>
                            <button
                              className="btn btn-delete btn-sm"
                              onClick={() => handleOpenConfirm(item)}
                              title="Hapus Materi"
                            >
                              <i className="bi bi-trash"></i>
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {selectedEdukasi && (
        <div className="modal-overlay active" onClick={handleCloseDetail}>
          <div
            className="modal-content detail-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button className="close-btn" onClick={handleCloseDetail}>
              &times;
            </button>

            <div className="modal-detail-grid">
              <div className="detail-img-wrapper">
                <img
                  src={selectedEdukasi.foto_url}
                  alt={selectedEdukasi.judul}
                  className="detail-img"
                />
              </div>

              <div className="detail-info">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '1rem',
                  }}
                >
                  <span className="category-tag">
                    {selectedEdukasi.kategori}
                  </span>
                  <span style={{ fontSize: '0.85rem', color: '#666' }}>
                    <i className="bi bi-calendar3"></i>{' '}
                    {selectedEdukasi.createdAt}
                  </span>
                </div>

                <h2 style={{ marginBottom: '0.75rem' }}>
                  {selectedEdukasi.judul}
                </h2>

                <div className="farmer-info" style={{ margin: '1rem 0' }}>
                  <p>
                    <strong>
                      <i className="bi bi-person"></i> Penulis:
                    </strong>{' '}
                    {selectedEdukasi.penulis}
                  </p>
                  {selectedEdukasi.sumber && (
                    <p>
                      <strong>
                        <i className="bi bi-bookmark"></i> Sumber:
                      </strong>{' '}
                      {selectedEdukasi.sumber}
                    </p>
                  )}
                </div>

                {selectedEdukasi.ringkasan && (
                  <div className="detail-desc" style={{ marginBottom: '1rem' }}>
                    <h3>Ringkasan</h3>
                    <p>{selectedEdukasi.ringkasan}</p>
                  </div>
                )}

                <div className="detail-desc">
                  <h3>Materi Lengkap</h3>
                  <p style={{ whiteSpace: 'pre-line' }}>
                    {selectedEdukasi.konten}
                  </p>
                </div>

                {selectedEdukasi.video_url && (
                  <a
                    href={selectedEdukasi.video_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary"
                    style={{ width: '100%' }}
                  >
                    <i className="bi bi-play-circle-fill"></i> Tonton Video
                    Panduan
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {isFormModalOpen && (
        <div className="modal-overlay active" onClick={handleCloseFormModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="close-btn" onClick={handleCloseFormModal}>
              &times;
            </button>

            <h2>
              {editingEdukasi
                ? 'Edit Materi Edukasi'
                : 'Tambah Materi Edukasi'}
            </h2>

            <form onSubmit={handleSubmit} className="upload-form">
              <div className="form-group">
                <label>Judul Materi / Video</label>
                <input
                  type="text"
                  name="judul"
                  defaultValue={editingEdukasi?.judul}
                  placeholder="Contoh: POC Murah Meriah dari Limbah Dapur"
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Kategori</label>
                  <select
                    name="kategori"
                    defaultValue={editingEdukasi?.kategori || 'Teknik Tanam'}
                  >
                    <option value="Teknik Tanam">Teknik Tanam</option>
                    <option value="Hama">Hama</option>
                    <option value="Bisnis">Bisnis</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Penulis / Narasumber</label>
                  <input
                    type="text"
                    name="penulis"
                    defaultValue={editingEdukasi?.penulis || user?.name || ''}
                    placeholder="Nama penulis"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Ringkasan Singkat</label>
                <textarea
                  name="ringkasan"
                  rows="2"
                  defaultValue={editingEdukasi?.ringkasan}
                  placeholder="Ringkasan singkat yang tampil di kartu edukasi..."
                ></textarea>
              </div>

              <div className="form-group">
                <label>Isi Materi / Penjelasan Lengkap</label>
                <textarea
                  name="konten"
                  rows="4"
                  defaultValue={editingEdukasi?.konten}
                  placeholder="Tuliskan langkah-langkah atau penjelasan lengkap materi pertanian..."
                  required
                ></textarea>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Tautan Video YouTube (Opsional)</label>
                  <input
                    type="url"
                    name="video_url"
                    defaultValue={editingEdukasi?.video_url}
                    placeholder="https://www.youtube.com/watch?v=..."
                  />
                </div>

                <div className="form-group">
                  <label>Sumber Referensi (Opsional)</label>
                  <input
                    type="text"
                    name="sumber"
                    defaultValue={editingEdukasi?.sumber}
                    placeholder="Contoh: Balai Penyuluhan Pertanian"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>
                  Gambar / Thumbnail{' '}
                  {editingEdukasi && '(Kosongkan jika tidak ingin mengubah)'}
                </label>
                <input
                  type="file"
                  name="foto"
                  accept="image/jpeg,image/png,image/webp"
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary submit-btn"
                disabled={submitting}
              >
                {submitting
                  ? 'Menyimpan...'
                  : editingEdukasi
                    ? 'Simpan Perubahan'
                    : 'Publikasikan Materi'}
              </button>
            </form>
          </div>
        </div>
      )}

      {isConfirmOpen && (
        <div className="modal-overlay active" onClick={handleCloseConfirm}>
          <div
            className="modal-content confirmation-modal"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: '400px', textAlign: 'center' }}
          >
            <div
              style={{
                fontSize: '3rem',
                color: '#c62828',
                marginBottom: '1rem',
              }}
            >
              <i className="bi bi-exclamation-triangle"></i>
            </div>

            <h2 style={{ marginBottom: '0.5rem' }}>Konfirmasi Hapus</h2>
            <p style={{ color: '#666', marginBottom: '2rem' }}>
              Yakin ingin menghapus materi{' '}
              <strong>{edukasiToDelete?.judul}</strong> ini? Tindakan ini tidak
              dapat dibatalkan.
            </p>

            <div
              style={{
                display: 'flex',
                gap: '1rem',
                justifyContent: 'center',
              }}
            >
              <button
                className="btn"
                onClick={handleCloseConfirm}
                style={{
                  background: '#e0e0e0',
                  color: '#333',
                  padding: '0.75rem 1.5rem',
                  borderRadius: '8px',
                }}
                disabled={submitting}
              >
                Batal
              </button>

              <button
                className="btn"
                onClick={confirmDelete}
                style={{
                  background: '#c62828',
                  color: '#fff',
                  padding: '0.75rem 1.5rem',
                  borderRadius: '8px',
                }}
                disabled={submitting}
              >
                {submitting ? 'Menghapus...' : 'Hapus Materi'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default Edukasi;