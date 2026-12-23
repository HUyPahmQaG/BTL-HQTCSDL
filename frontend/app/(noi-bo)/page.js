'use client';

import Link from 'next/link';
import { usePhien } from '@/components/PhienDangNhap';
import { trangCuaVaiTro } from '@/lib/menu';
import { TEN_VAI_TRO, ngay } from '@/lib/dinhDang';

export default function TrangChu() {
  const { nhanVien } = usePhien();
  const loiTat = trangCuaVaiTro(nhanVien.ChucVu).filter((t) => t.href !== '/');

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-zinc-900">Xin chào, {nhanVien.HoTen}</h1>
        <p className="mt-1 text-sm text-zinc-500">
          Vai trò: {TEN_VAI_TRO[nhanVien.ChucVu]} · Hôm nay {ngay(new Date())}
        </p>
      </div>
      <h2 className="mb-3 text-sm font-semibold text-zinc-700">Chức năng của bạn</h2>
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {loiTat.map((t) => (
          <li key={t.href}>
            <Link
              href={t.href}
              className="block h-full rounded-lg border border-zinc-200 bg-white p-4 transition-colors hover:border-brand-300 hover:bg-brand-50"
            >
              <div className="font-semibold text-brand-800">{t.nhan}</div>
              <div className="mt-1 text-sm text-zinc-600">{t.moTa}</div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
