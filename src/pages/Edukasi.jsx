import React from 'react';

const Edukasi = () => {
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: '#f8faf9' }}>
      <div style={{ backgroundColor: '#1b5e20', color: '#fff', padding: '32px 24px' }}>
        <h2 style={{ margin: 0, fontSize: '24px', color: '#fff' }}>Edukasi Pertanian</h2>
        <p style={{ margin: '6px 0 0', opacity: 0.9, fontSize: '14px' }}>
          Pusat video edukasi, panduan budidaya, dan manajemen hama tanaman.
        </p>
      </div>
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px', textAlign: 'center' }}>
        <p style={{ color: '#333', fontSize: '16px', lineHeight: 1.6 }}>
          Konten Pusat Video & Artikel Edukasi Pertanian<br />
          <strong>(Bagian Modul 2 - Adisty)</strong>
        </p>
      </div>
    </div>
  );
};

export default Edukasi;