import React from 'react';

const JualPanen = () => {
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: '#f8faf9' }}>
      <div style={{ backgroundColor: '#1b5e20', color: '#fff', padding: '32px 24px' }}>
        <h2 style={{ margin: 0, fontSize: '24px' }}>Kelola & Jual Panen</h2>
        <p style={{ margin: '6px 0 0', opacity: 0.9, fontSize: '14px' }}>
          Tambah dan atur daftar komoditas hasil panen Anda.
        </p>
      </div>
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px', textAlign: 'center' }}>
        <p style={{ color: '#333', fontSize: '16px', lineHeight: 1.6 }}>
          Konten Upload & Manajemen Produk Hasil Panen<br />
          <strong>(Bagian Modul 2 - Adisty)</strong>
        </p>
      </div>
    </div>
  );
};

export default JualPanen;