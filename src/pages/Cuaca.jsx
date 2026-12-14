import React from 'react';

const Cuaca = () => {
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: '#f8faf9' }}>
      <div style={{ backgroundColor: '#1b5e20', color: '#fff', padding: '32px 24px' }}>
        <h2 style={{ margin: 0, fontSize: '24px' }}>Info Cuaca & Tanam</h2>
        <p style={{ margin: '6px 0 0', opacity: 0.9, fontSize: '14px' }}>
          Pantau kondisi cuaca harian untuk jadwal tanam optimal.
        </p>
      </div>
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px', textAlign: 'center' }}>
        <p style={{ color: '#333', fontSize: '16px', lineHeight: 1.6 }}>
          Konten Prakiraan Cuaca & Rekomendasi Tanam<br />
          <strong>(Bagian Modul 3 - Bagas)</strong>
        </p>
      </div>
    </div>
  );
};

export default Cuaca;