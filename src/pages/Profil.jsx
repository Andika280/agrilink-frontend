import React from 'react';

const Profil = () => {
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: '#f8faf9' }}>
      <div style={{ backgroundColor: '#1b5e20', color: '#fff', padding: '32px 24px' }}>
        <h2 style={{ margin: 0, fontSize: '24px', color: '#fff' }}>Profil Pengguna</h2>
        <p style={{ margin: '6px 0 0', opacity: 0.9, fontSize: '14px' }}>
          Kelola informasi akun dan identitas diri pengguna.
        </p>
      </div>
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px', textAlign: 'center' }}>
        <p style={{ color: '#333', fontSize: '16px', lineHeight: 1.6 }}>
          Konten Kelola Profil & Data Diri Pengguna<br />
          <strong>(Bagian Modul 3 - Bagas)</strong>
        </p>
      </div>
    </div>
  );
};

export default Profil;