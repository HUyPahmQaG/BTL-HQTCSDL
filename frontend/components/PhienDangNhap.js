'use client';

// Giữ thông tin nhân viên đang đăng nhập cho toàn bộ giao diện.

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '@/lib/api';
import { layNhanVien, layToken, luuPhien, tokenHetHan, xoaPhien } from '@/lib/phien';

const NguCanh = createContext(null);

export function PhienProvider({ children }) {
  const [nhanVien, setNhanVien] = useState(null);
  const [sanSang, setSanSang] = useState(false);

  useEffect(() => {
    const token = layToken();
    const nv = layNhanVien();
    if (token && nv && !tokenHetHan(token)) setNhanVien(nv);
    else xoaPhien();
    setSanSang(true);
  }, []);

  const dangNhap = useCallback(async (TenDangNhap, MatKhau) => {
    const kq = await api.post('/auth/login', { TenDangNhap, MatKhau });
    luuPhien(kq.token, kq.nhanVien);
    setNhanVien(kq.nhanVien);
    return kq.nhanVien;
  }, []);

  const dangXuat = useCallback(() => {
    xoaPhien();
    setNhanVien(null);
  }, []);

  const giaTri = useMemo(() => ({ nhanVien, sanSang, dangNhap, dangXuat }), [nhanVien, sanSang, dangNhap, dangXuat]);
  return <NguCanh.Provider value={giaTri}>{children}</NguCanh.Provider>;
}

export function usePhien() {
  const ctx = useContext(NguCanh);
  if (!ctx) throw new Error('usePhien phải dùng bên trong PhienProvider');
  return ctx;
}
