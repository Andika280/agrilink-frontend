import React from 'react';
import { Link } from 'react-router-dom';
import '../assets/styles/footer.css';

const Footer = () => {
  return (
    <footer className="site-footer">
      <div className="container footer-main">
        {/* Brand & Deskripsi Singkat */}
        <div className="footer-brand">
          <Link to="/" className="footer-logo">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="32"
              height="32"
              fill="currentColor"
              className="bi bi-leaf-fill"
              viewBox="0 0 16 16"
            >
              <path d="M1.4 1.7c.217.289.65.84 1.725 1.274 1.093.44 2.885.774 5.834.528 2.02-.168 3.431.51 4.326 1.556C14.161 6.082 14.5 7.41 14.5 8.5q0 .344-.027.734C13.387 8.252 11.877 7.76 10.39 7.5c-2.016-.288-4.188-.445-5.59-2.045-.142-.162-.402-.102-.379.112.108.985 1.104 1.82 1.844 2.308 2.37 1.566 5.772-.118 7.6 3.071.505.8 1.374 2.7 1.75 4.292.07.298-.066.611-.354.715a.7.7 0 0 1-.161.042 1 1 0 0 1-1.08-.794c-.13-.97-.396-1.913-.868-2.77C12.173 13.386 10.565 14 8 14c-1.854 0-3.32-.544-4.45-1.435-1.124-.887-1.889-2.095-2.39-3.383-1-2.562-1-5.536-.65-7.28L.73.806z" />
            </svg>
            <span>Agrilink ID</span>
          </Link>
          <p className="footer-desc">
            Platform digital yang menghubungkan petani lokal langsung dengan pembeli, lengkap dengan informasi cuaca dan edukasi pertanian.
          </p>
        </div>

        {/* Navigasi */}
        <div className="footer-col">
          <h4>Menu</h4>
          <ul className="footer-links">
            <li><Link to="/">Beranda</Link></li>
            <li><Link to="/marketplace">Marketplace</Link></li>
            <li><Link to="/cuaca">Info Cuaca</Link></li>
            <li><Link to="/edukasi">Video Edukasi</Link></li>
          </ul>
        </div>

        {/* Kontak */}
        <div className="footer-col">
          <h4>Kontak</h4>
          <ul className="footer-contact-list">
            <li><i className="bi bi-geo-alt"></i> Bandung, Jawa Barat</li>
            <li><i className="bi bi-envelope"></i> info@agrilink.id</li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container">
          <p>&copy; 2026 Agrilink ID. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
