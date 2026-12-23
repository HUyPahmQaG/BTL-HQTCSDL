'use client';

// Bố cục chung sau khi đăng nhập: thanh trên, menu trái theo vai trò, nội dung bên phải.
// Gõ thẳng URL của trang không thuộc vai trò thì hiện "Bạn không có quyền truy cập".

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { usePhien } from './PhienDangNhap';
import { DangTai, Nut, ghep } from './ui';
import { duocVao, timTrang, trangCuaVaiTro } from '@/lib/menu';
import { TEN_VAI_TRO } from '@/lib/dinhDang';

function KhongCoQuyen({ trang, vaiTro }) {
  return (
    <div className="mx-auto mt-10 max-w-md rounded-lg border border-zinc-200 bg-white p-6 text-center">
      <h1 className="text-lg font-semibold text-zinc-900">Bạn không có quyền truy cập</h1>
      <p className="mt-2 text-sm text-zinc-600">
        Trang <strong>{trang.nhan}</strong> dành cho: {trang.vaiTro.map((v) => TEN_VAI_TRO[v]).join(', ')}. Tài khoản của bạn có
        vai trò <strong>{TEN_VAI_TRO[vaiTro]}</strong>.
      </p>
      <Link href="/" className="mt-4 inline-block text-sm font-medium text-brand-700 hover:underline">
        Về trang chủ
      </Link>
    </div>
  );
}

export default function KhungNoiBo({ children }) {
  const { nhanVien, sanSang, dangXuat } = usePhien();
  const duongDan = usePathname();
  const router = useRouter();
  const [moMenu, setMoMenu] = useState(false);

  useEffect(() => {
    if (sanSang && !nhanVien) router.replace('/dang-nhap');
  }, [sanSang, nhanVien, router]);

  useEffect(() => {
    setMoMenu(false);
  }, [duongDan]);

  if (!sanSang || !nhanVien) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <DangTai chu="Đang kiểm tra đăng nhập..." />
      </div>
    );
  }

  const trang = timTrang(duongDan);
  const coQuyen = !trang || duocVao(trang, nhanVien.ChucVu);
  const menu = trangCuaVaiTro(nhanVien.ChucVu);

  const xuLyDangXuat = () => {
    dangXuat();
    router.replace('/dang-nhap');
  };

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-zinc-200 bg-white px-4 khong-in">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            className="rounded-md border border-zinc-300 px-2.5 py-1 text-sm text-zinc-700 lg:hidden"
            onClick={() => setMoMenu((v) => !v)}
            aria-expanded={moMenu}
            aria-controls="menu-trai"
          >
            Menu
          </button>
          <Link href="/" className="flex min-w-0 items-baseline gap-2">
            <span className="text-base font-semibold text-brand-800">Nhà sách</span>
            <span className="hidden truncate text-sm text-zinc-500 sm:inline">Quản lý nội bộ</span>
          </Link>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden text-right leading-tight sm:block">
            <div className="text-sm font-medium text-zinc-900">{nhanVien.HoTen}</div>
            <div className="text-xs text-zinc-500">{TEN_VAI_TRO[nhanVien.ChucVu]}</div>
          </div>
          <Nut kieu="phu" co="nho" onClick={xuLyDangXuat}>
            Đăng xuất
          </Nut>
        </div>
      </header>

      <div className="flex">
        {moMenu && (
          <div className="fixed inset-0 top-14 z-20 bg-zinc-900/30 lg:hidden" onClick={() => setMoMenu(false)} aria-hidden="true" />
        )}
        <nav
          id="menu-trai"
          aria-label="Menu chính"
          className={ghep(
            'khong-in fixed top-14 bottom-0 left-0 z-20 w-56 overflow-y-auto border-r border-zinc-200 bg-white py-3',
            'lg:sticky lg:block lg:h-[calc(100vh-3.5rem)]',
            moMenu ? 'block' : 'hidden',
          )}
        >
          <div className="px-4 pb-3 sm:hidden">
            <div className="text-sm font-medium text-zinc-900">{nhanVien.HoTen}</div>
            <div className="text-xs text-zinc-500">{TEN_VAI_TRO[nhanVien.ChucVu]}</div>
          </div>
          <ul className="space-y-0.5 px-2">
            {menu.map((muc) => {
              const dangMo = trang?.href === muc.href;
              return (
                <li key={muc.href}>
                  <Link
                    href={muc.href}
                    aria-current={dangMo ? 'page' : undefined}
                    className={ghep(
                      'block rounded-md px-3 py-2 text-sm',
                      dangMo ? 'bg-brand-50 font-semibold text-brand-800' : 'text-zinc-700 hover:bg-zinc-100',
                    )}
                  >
                    {muc.nhan}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <main className="min-w-0 flex-1 px-4 py-5 lg:px-6">
          <div className="mx-auto max-w-[1400px]">
            {coQuyen ? children : <KhongCoQuyen trang={trang} vaiTro={nhanVien.ChucVu} />}
          </div>
        </main>
      </div>
    </div>
  );
}
