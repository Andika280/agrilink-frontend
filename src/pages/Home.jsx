import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: '#f8faf9' }}>
      <div style={{ backgroundColor: '#1b5e20', color: '#fff', padding: '32px 24px' }}>
        <h2 style={{ margin: 0, fontSize: '24px', color: '#fff' }}>Beranda Agrilink ID</h2>
        <p style={{ margin: '6px 0 0', opacity: 0.9, fontSize: '14px' }}>
          Halaman utama platform digital pertanian Agrilink ID.
        </p>
      </div>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 20px', textAlign: 'center', gap: '16px' }}>
        <p style={{ color: '#333', fontSize: '16px', lineHeight: 1.6, margin: 0 }}>
          Konten Halaman Beranda / Landing Page<br />
          <strong>(Bagian Modul 3 - Bagas)</strong>
        </p>
        <Link
          to="/marketplace"
          style={{
            backgroundColor: '#1b5e20',
            color: '#fff',
            padding: '10px 20px',
            borderRadius: '8px',
            textDecoration: 'none',
            fontSize: '14px',
            fontWeight: 600
          }}
        >
          Lanjut ke Marketplace (Modul 1)
        </Link>
      </div>
    </div>
  );
};

export default Home;