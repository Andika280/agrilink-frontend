import React, { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from './AuthContext';

const UserContext = createContext();

export const useUsers = () => useContext(UserContext);

export const UserProvider = ({ children }) => {
  const [farmers, setFarmers] = useState([]);
  const { user } = useAuth();

  const normalizeFarmer = (item) => ({
    ...item,
    phone: item.no_wa || item.phone || '-',
    alamat: item.alamat || '-'
  });

  const fetchFarmers = async () => {
    if (!user || (user.role || '').toLowerCase() !== 'admin') {
      setFarmers([]);
      return;
    }

    try {
      const res = await api.get('/admin/petani');
      const list = Array.isArray(res.data?.data)
        ? res.data.data
        : Array.isArray(res.data)
          ? res.data
          : [];
      setFarmers(list.map(normalizeFarmer));
    } catch (err) {
      if (err.response?.status === 404) {
        try {
          const fallback = await api.get('/petani');
          const list = Array.isArray(fallback.data?.data) ? fallback.data.data : [];
          setFarmers(list.map(normalizeFarmer));
        } catch (fallbackErr) {
          console.error(fallbackErr);
        }
      } else {
        console.error(err);
      }
    }
  };

  useEffect(() => {
    fetchFarmers();
  }, [user]);

  const addFarmer = async (payload) => {
    try {
      const res = await api.post('/admin/petani', payload);
      if (res.status === 200 || res.status === 201) {
        await fetchFarmers();
        return true;
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menambahkan akun petani.');
    }
    return false;
  };

  const updateFarmer = async (id, payload) => {
    try {
      const res = await api.put(`/admin/petani/${id}`, payload);
      if (res.status === 200) {
        await fetchFarmers();
        return true;
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal memperbarui akun petani.');
    }
    return false;
  };

  const deleteFarmer = async (id) => {
    try {
      const res = await api.delete(`/admin/petani/${id}`);
      if (res.status === 200 || res.status === 204) {
        await fetchFarmers();
        return true;
      }
    } catch (err) {
      console.error(err);
    }
    return false;
  };

  return (
    <UserContext.Provider
      value={{
        farmers,
        addFarmer,
        updateFarmer,
        deleteFarmer,
        refreshFarmers: fetchFarmers
      }}
    >
      {children}
    </UserContext.Provider>
  );
};
