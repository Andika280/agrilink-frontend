import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useUsers } from '../services/UserContext';
import '../assets/styles/style1.css';

const Signup = () => {
  const { addFarmer } = useUsers();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    alamat: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Password dan konfirmasi password tidak cocok');
      return;
    }

    const success = await addFarmer({
      name: formData.name,
      no_wa: formData.phone,
      alamat: formData.alamat || '-',
      email: formData.email,
      password: formData.password,
      role: 'petani'
    });

    if (success) {
      alert('Akun petani berhasil didaftarkan!');
      navigate('/admin');
    } else {
      setError('Gagal mendaftarkan akun petani.');
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-branding">
          <i className="bi bi-person-plus-fill logo-icon"></i>
          <h1>Daftar Akun Petani</h1>
          <p className="subtitle">Bergabung dengan ekosistem digital Agrilink ID</p>
        </div>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <i className="bi bi-person-fill"></i>
            <input type="text" name="name" placeholder="Nama Lengkap" onChange={handleChange} required />
          </div>
          <div className="input-group">
            <i className="bi bi-whatsapp"></i>
            <input type="text" name="phone" placeholder="Nomor WhatsApp (misal: 62812...)" onChange={handleChange} required />
          </div>
          <div className="input-group">
            <i className="bi bi-geo-alt-fill"></i>
            <input type="text" name="alamat" placeholder="Alamat (misal: Indramayu)" onChange={handleChange} />
          </div>
          <div className="input-group">
            <i className="bi bi-envelope-fill"></i>
            <input type="email" name="email" placeholder="Email" onChange={handleChange} required />
          </div>
          <div className="input-group">
            <i className="bi bi-lock-fill"></i>
            <input type="password" name="password" placeholder="Password" onChange={handleChange} required />
          </div>
          <div className="input-group">
            <i className="bi bi-check-circle-fill"></i>
            <input type="password" name="confirmPassword" placeholder="Konfirmasi Password" onChange={handleChange} required />
          </div>
          <button type="submit" className="btn-auth">Daftar</button>
          <div className="auth-footer">
            <p>Kembali ke <Link to="/admin">Dashboard Admin</Link></p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Signup;
