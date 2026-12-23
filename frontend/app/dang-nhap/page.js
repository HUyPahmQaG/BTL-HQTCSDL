'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { usePhien } from '@/components/PhienDangNhap';
import { Nut, ONhap, ThongBao, TruongNhap } from '@/components/ui';

export default function TrangDangNhap() {
  const { nhanVien, sanSang, dangNhap } = usePhien();
  const router = useRouter();
  const [TenDangNhap, setTenDangNhap] = useState('');
  const [MatKhau, setMatKhau] = useState('');
  const [loi, setLoi] = useState('');
  const [dangGui, setDangGui] = useState(false);
  const [hetHan, setHetHan] = useState(false);

  useEffect(() => {
    setHetHan(new URLSearchParams(window.location.search).has('het-han'));
  }, []);

  useEffect(() => {
    if (sanSang && nhanVien) router.replace('/');
  }, [sanSang, nhanVien, router]);

  async function gui(e) {
    e.preventDefault();
    if (dangGui) return;
    if (!TenDangNhap.trim() || !MatKhau) {
      setLoi('Vui lòng nhập tên đăng nhập và mật khẩu');
      return;
    }
    setDangGui(true);
    setLoi('');
    try {
      await dangNhap(TenDangNhap.trim(), MatKhau);
      router.replace('/');
    } catch (err) {
      setLoi(err.message);
      setDangGui(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <div className="text-2xl font-semibold text-brand-800">Nhà sách</div>
          <div className="mt-1 text-sm text-zinc-500">Hệ thống quản lý nội bộ</div>
        </div>
        <form onSubmit={gui} className="rounded-lg border border-zinc-200 bg-white p-6" noValidate>
          <h1 className="mb-4 text-lg font-semibold text-zinc-900">Đăng nhập</h1>
          {hetHan && !loi && (
            <ThongBao tone="canhBao" className="mb-4">
              Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.
            </ThongBao>
          )}
          <div className="space-y-4">
            <TruongNhap nhan="Tên đăng nhập">
              <ONhap
                name="TenDangNhap"
                autoComplete="username"
                autoFocus
                value={TenDangNhap}
                onChange={(e) => setTenDangNhap(e.target.value)}
              />
            </TruongNhap>
            <TruongNhap nhan="Mật khẩu">
              <ONhap
                name="MatKhau"
                type="password"
                autoComplete="current-password"
                value={MatKhau}
                onChange={(e) => setMatKhau(e.target.value)}
              />
            </TruongNhap>
          </div>
          <Nut type="submit" className="mt-5 w-full" dangXuLy={dangGui}>
            {dangGui ? 'Đang đăng nhập...' : 'Đăng nhập'}
          </Nut>
          <ThongBao tone="loi" className="mt-4">
            {loi}
          </ThongBao>
        </form>
        <p className="mt-4 text-center text-xs text-zinc-500">
          Tài khoản demo: quanly, banhang, kho. Mật khẩu: 123456
        </p>
      </div>
    </div>
  );
}
