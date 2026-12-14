import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import '../assets/styles/style-cuaca.css';
import BgCuaca from '../assets/images/BgCuaca.jpg';

const Cuaca = () => {
  const [kota, setKota] = useState('Bandung');
  const [inputKota, setInputKota] = useState('Bandung');
  const [weather, setWeather] = useState(null);
  const [prakiraan, setPrakiraan] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const getWeatherIcon = (kondisi = '') => {
    const text = kondisi.toLowerCase();
    if (text.includes('hujan') && text.includes('petir')) return 'bi bi-cloud-lightning-fill';
    if (text.includes('hujan')) return 'bi bi-cloud-rain-fill';
    if (text.includes('berawan') && text.includes('cerah')) return 'bi bi-cloud-sun-fill';
    if (text.includes('berawan') || text.includes('mendung')) return 'bi bi-cloud-fill';
    if (text.includes('cerah')) return 'bi bi-sun-fill';
    return 'bi bi-cloud-sun-fill';
  };

  useEffect(() => {
    const fetchWeatherData = async () => {
      try {
        setLoading(true);
        setErrorMsg('');

        const [resCuaca, resPrakiraan] = await Promise.all([
          api.get('/cuaca', { params: { kota } }),
          api.get('/cuaca/prakiraan', { params: { kota } }),
        ]);

        if (resCuaca.data?.success) {
          setWeather(resCuaca.data.data);
        }

        if (resPrakiraan.data?.success) {
          setPrakiraan(resPrakiraan.data.data?.prakiraan || []);
        }
      } catch (error) {
        console.error('Gagal mengambil data cuaca:', error);
        setWeather(null);
        setPrakiraan([]);
        setErrorMsg(
          error.response?.data?.message || 'Gagal mengambil data cuaca real-time dari server.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchWeatherData();
  }, [kota]);

  const handleCariKota = (e) => {
    e.preventDefault();
    if (inputKota.trim()) {
      setKota(inputKota.trim());
    }
  };

  const rekomendasiKomoditas = weather?.rekomendasi_komoditas || [];

  return (
    <section className="cuaca-page">
      <div className="cuaca-overlay">
        <img src={BgCuaca} alt="Weather Background" className="cuaca-bg-img" />
      </div>

      <div className="cuaca-container container">
        <header
          className="page-header"
          style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem' }}
        >
          <div>
            <h1>Info Cuaca & Tanam</h1>
            <p>Pantau kondisi cuaca real-time untuk hasil panen maksimal.</p>
          </div>

          <form onSubmit={handleCariKota} style={{ display: 'flex', gap: '0.5rem', minWidth: '280px' }}>
            <input
              type="text"
              value={inputKota}
              onChange={(e) => setInputKota(e.target.value)}
              placeholder="Cari kota (misal: Bandung, Indramayu)..."
              style={{ backgroundColor: '#ffffff' }}
            />
            <button type="submit" className="btn btn-primary" disabled={loading}>
              <i className="bi bi-search"></i> Cari
            </button>
          </form>
        </header>

        {loading ? (
          <div className="weather-dashboard card" style={{ textAlign: 'center' }}>
            <p style={{ margin: 0, color: '#2e7d32', fontWeight: 600 }}>
              Mengambil data cuaca real-time untuk {kota}...
            </p>
          </div>
        ) : errorMsg || !weather ? (
          <div className="weather-dashboard card" style={{ textAlign: 'center' }}>
            <p style={{ margin: 0, color: '#d32f2f', fontWeight: 600 }}>
              {errorMsg || 'Data cuaca tidak tersedia.'}
            </p>
          </div>
        ) : (
          <div className="cuaca-content">
            <div className="weather-dashboard card">
              <div className="weather-main-info">
                <div className="weather-icon-large">
                  <i className={getWeatherIcon(weather.kondisi)}></i>
                </div>

                <div className="weather-stats">
                  <div className="weather-temp">{Math.round(Number(weather.suhu))}°C</div>

                  <div className="weather-condition">{weather.kondisi}</div>

                  <div className="weather-location">
                    <i className="bi bi-geo-alt-fill"></i>
                    {weather.kota}
                  </div>

                  <div className="weather-update">
                    Update: {new Date(weather.updated_at).toLocaleString('id-ID')}
                  </div>
                </div>
              </div>

              <div className="weather-details-grid">
                <div className="detail-item">
                  <span className="detail-label">Kelembaban</span>
                  <span className="detail-value">{weather.kelembaban}%</span>
                </div>

                <div className="detail-item">
                  <span className="detail-label">Kecepatan Angin</span>
                  <span className="detail-value">{weather.kecepatan_angin} km/h</span>
                </div>

                <div className="detail-item" style={{ gridColumn: 'span 2' }}>
                  <span className="detail-label">Rekomendasi Aktivitas Lahan</span>
                  <span className="detail-value" style={{ fontSize: '1rem', fontWeight: 600, color: '#2e7d32' }}>
                    {weather.rekomendasi_tanam}
                  </span>
                </div>
              </div>
            </div>

            <section className="recommendations-section">
              <h2 className="section-title">
                Rekomendasi Tanam Minggu Ini ({weather.kota})
              </h2>

              <div className="tanam-grid">
                {rekomendasiKomoditas.map((item, idx) => (
                  <div key={idx} className="card tanam-card">
                    <div
                      className="tanam-icon"
                      style={{ backgroundColor: item.icon_bg || '#e8f5e9' }}
                    >
                      <i
                        className={item.icon || 'bi bi-tree-fill'}
                        style={{ color: item.icon_color || '#2e7d32' }}
                      ></i>
                    </div>

                    <div className="tanam-info">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                        <h3 style={{ marginBottom: 0 }}>{item.nama}</h3>
                        <span
                          style={{
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            padding: '0.25rem 0.6rem',
                            borderRadius: '6px',
                            backgroundColor: item.status?.includes('Waspada') ? '#ffe0b2' : '#c8e6c9',
                            color: item.status?.includes('Waspada') ? '#e65100' : '#1b5e20',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {item.status}
                        </span>
                      </div>
                      <p>{item.deskripsi}</p>
                    </div>
                  </div>
                ))}
              </div>

              {prakiraan.length > 0 && (
                <>
                  <h2 className="section-title" style={{ marginTop: '1rem' }}>
                    Prakiraan Cuaca 5 Hari ({weather.kota})
                  </h2>
                  <div className="tanam-grid">
                    {prakiraan.map((item, idx) => (
                      <div key={idx} className="card tanam-card">
                        <div className="tanam-icon" style={{ backgroundColor: '#e8f5e9' }}>
                          <i className={getWeatherIcon(item.kondisi)} style={{ color: '#2e7d32' }}></i>
                        </div>
                        <div className="tanam-info">
                          <h3>{item.hari}</h3>
                          <p>
                            <strong>{item.kondisi}</strong> ({item.suhu_min}°C - {item.suhu_max}°C)
                            <br />
                            Kelembaban: {item.kelembaban}%
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </section>
          </div>
        )}
      </div>
    </section>
  );
};

export default Cuaca;