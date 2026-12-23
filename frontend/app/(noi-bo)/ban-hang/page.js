'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { api } from '@/lib/api';
import { useTaiDuLieu } from '@/lib/hooks';
import { chuaChuoi, tien } from '@/lib/dinhDang';
import HoaDonIn from '@/components/HoaDonIn';
import {
  Bang, HopThoai, NhanHang, Nut, ONhap, Td, Th, The, ThongBao, TieuDeTrang, TruongNhap, VungDuLieu,
} from '@/components/ui';

function ChonSoLuong({ giaTri, toiDa, onDoi }) {
  return (
    <div className="inline-flex items-center rounded-md border border-zinc-300">
      <button
        type="button"
        className="h-8 w-8 text-zinc-700 hover:bg-zinc-100 disabled:opacity-40"
        onClick={() => onDoi(giaTri - 1)}
        disabled={giaTri <= 1}
        aria-label="Giảm số lượng"
      >
        −
      </button>
      <input
        type="number"
        min={1}
        max={toiDa}
        value={giaTri}
        onChange={(e) => {
          const n = Math.floor(Number(e.target.value));
          if (Number.isFinite(n)) onDoi(n);
        }}
        className="so h-8 w-12 border-x border-zinc-300 text-center outline-none"
        aria-label="Số lượng"
      />
      <button
        type="button"
        className="h-8 w-8 text-zinc-700 hover:bg-zinc-100 disabled:opacity-40"
        onClick={() => onDoi(giaTri + 1)}
        disabled={giaTri >= toiDa}
        aria-label="Tăng số lượng"
      >
        +
      </button>
    </div>
  );
}

export default function TrangBanHang() {
  const sach = useTaiDuLieu(() => api.get('/sach/con-hang'), []);
  const [tuKhoa, setTuKhoa] = useState('');
  const [gio, setGio] = useState([]);

  const [sdt, setSdt] = useState('');
  const [khach, setKhach] = useState(null);
  const [trangThaiTim, setTrangThaiTim] = useState('chua'); // chua | dangTim | khongThay
  const [tenKhachMoi, setTenKhachMoi] = useState('');
  const [dangThemKhach, setDangThemKhach] = useState(false);
  const [loiKhach, setLoiKhach] = useState('');

  const [diem, setDiem] = useState(null);
  const [dangThanhToan, setDangThanhToan] = useState(false);
  const dangGuiRef = useRef(false);
  const [loiThanhToan, setLoiThanhToan] = useState('');
  const [ketQua, setKetQua] = useState(null);

  const dsLoc = useMemo(() => {
    const ds = sach.duLieu || [];
    if (!tuKhoa.trim()) return ds;
    return ds.filter((s) => chuaChuoi(s.TenSach, tuKhoa) || chuaChuoi(s.TacGia, tuKhoa));
  }, [sach.duLieu, tuKhoa]);

  const tongTien = gio.reduce((t, d) => t + d.GiaBan * d.SoLuong, 0);

  // Điểm sẽ cộng lấy từ API fn_DiemQuyDoi
  useEffect(() => {
    if (!khach || tongTien <= 0) {
      setDiem(null);
      return undefined;
    }
    let huy = false;
    const hen = setTimeout(async () => {
      try {
        const kq = await api.get('/hoadon/diem', { tongtien: tongTien });
        if (!huy) setDiem(kq.Diem);
      } catch {
        if (!huy) setDiem(null);
      }
    }, 250);
    return () => {
      huy = true;
      clearTimeout(hen);
    };
  }, [khach, tongTien]);

  function themVaoGio(s) {
    setLoiThanhToan('');
    setGio((cu) => {
      const co = cu.find((d) => d.MaSach === s.MaSach);
      if (co) {
        return cu.map((d) => (d.MaSach === s.MaSach ? { ...d, SoLuong: Math.min(d.SoLuong + 1, d.SoLuongTon) } : d));
      }
      return [...cu, { MaSach: s.MaSach, TenSach: s.TenSach, TacGia: s.TacGia, GiaBan: s.GiaBan, SoLuongTon: s.SoLuongTon, SoLuong: 1 }];
    });
  }

  function doiSoLuong(MaSach, soLuong) {
    setGio((cu) => cu.map((d) => (d.MaSach === MaSach ? { ...d, SoLuong: Math.max(1, Math.min(soLuong, d.SoLuongTon)) } : d)));
  }

  function xoaKhoiGio(MaSach) {
    setGio((cu) => cu.filter((d) => d.MaSach !== MaSach));
  }

  async function timKhach(e) {
    e?.preventDefault();
    const so = sdt.trim();
    setLoiKhach('');
    setKhach(null);
    if (!so) {
      setTrangThaiTim('chua');
      return;
    }
    setTrangThaiTim('dangTim');
    try {
      const ds = await api.get('/khachhang', { sdt: so });
      const kh = ds.find((k) => k.SDT === so);
      if (kh) {
        setKhach(kh);
        setTrangThaiTim('chua');
      } else {
        setTrangThaiTim('khongThay');
      }
    } catch (err) {
      setLoiKhach(err.message);
      setTrangThaiTim('chua');
    }
  }

  async function themKhachMoi(e) {
    e.preventDefault();
    if (dangThemKhach) return;
    if (!tenKhachMoi.trim()) {
      setLoiKhach('Vui lòng nhập họ tên khách');
      return;
    }
    setDangThemKhach(true);
    setLoiKhach('');
    try {
      const kh = await api.post('/khachhang', { HoTen: tenKhachMoi.trim(), SDT: sdt.trim() });
      setKhach(kh);
      setTrangThaiTim('chua');
      setTenKhachMoi('');
    } catch (err) {
      setLoiKhach(err.message);
    } finally {
      setDangThemKhach(false);
    }
  }

  function boChonKhach() {
    setKhach(null);
    setSdt('');
    setTrangThaiTim('chua');
    setLoiKhach('');
  }

  async function thanhToan() {
    if (dangGuiRef.current || gio.length === 0) return;
    dangGuiRef.current = true;
    setDangThanhToan(true);
    setLoiThanhToan('');
    try {
      const kq = await api.post('/hoadon', {
        MaKH: khach ? khach.MaKH : null,
        ChiTiet: gio.map((d) => ({ MaSach: d.MaSach, SoLuong: d.SoLuong })),
      });
      let dong = null;
      try {
        dong = await api.get(`/hoadon/${kq.MaHD}`);
      } catch {
        dong = null;
      }
      setKetQua({ ...kq, dong, khach });
      setGio([]);
      boChonKhach();
      sach.taiLai();
    } catch (err) {
      setLoiThanhToan(err.message);
    } finally {
      dangGuiRef.current = false;
      setDangThanhToan(false);
    }
  }

  return (
    <div>
      <TieuDeTrang tieuDe="Bán hàng" moTa="Chọn sách vào giỏ, nhập số điện thoại để tích điểm cho khách, rồi thanh toán." />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]">
        <The tieuDe="Chọn sách" moTa="Chỉ hiện sách còn hàng" khongDem>
          <div className="border-b border-zinc-200 p-3">
            <ONhap
              type="search"
              placeholder="Tìm theo tên sách hoặc tác giả"
              value={tuKhoa}
              onChange={(e) => setTuKhoa(e.target.value)}
              aria-label="Tìm sách"
            />
          </div>
          <div className="max-h-[calc(100vh-17rem)] min-h-64 overflow-y-auto">
            <VungDuLieu
              dangTai={sach.dangTai}
              loi={sach.loi}
              onThuLai={sach.taiLai}
              rong={dsLoc.length === 0}
              chuRong={tuKhoa ? 'Không tìm thấy sách phù hợp' : 'Không còn sách nào trong kho'}
            >
              <Bang>
                <thead className="sticky top-0">
                  <tr>
                    <Th>Tên sách</Th>
                    <Th so>Giá bán</Th>
                    <Th so>Tồn</Th>
                    <Th className="w-20" />
                  </tr>
                </thead>
                <tbody>
                  {dsLoc.map((s) => {
                    const trongGio = gio.find((d) => d.MaSach === s.MaSach);
                    const het = trongGio && trongGio.SoLuong >= s.SoLuongTon;
                    return (
                      <tr key={s.MaSach} className="hover:bg-zinc-50">
                        <Td>
                          <div className="font-medium text-zinc-900">{s.TenSach}</div>
                          <div className="text-xs text-zinc-500">
                            {s.TacGia} · {s.TenTL}
                          </div>
                        </Td>
                        <Td so>{tien(s.GiaBan)}</Td>
                        <Td so className={s.SoLuongTon < 10 ? 'text-amber-700' : ''}>
                          {s.SoLuongTon}
                        </Td>
                        <Td className="text-right">
                          <Nut kieu="phu" co="nho" onClick={() => themVaoGio(s)} disabled={het} title={het ? 'Đã đủ số lượng tồn' : ''}>
                            {trongGio ? `Thêm (${trongGio.SoLuong})` : 'Thêm'}
                          </Nut>
                        </Td>
                      </tr>
                    );
                  })}
                </tbody>
              </Bang>
            </VungDuLieu>
          </div>
        </The>

        <div className="space-y-4">
          <The tieuDe="Giỏ hàng" hanhDong={gio.length > 0 && (
            <Nut kieu="nhatDo" co="nho" onClick={() => setGio([])} disabled={dangThanhToan}>
              Xóa hết
            </Nut>
          )} khongDem>
            {gio.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-zinc-500">Giỏ hàng trống. Bấm “Thêm” ở danh sách sách bên trái.</p>
            ) : (
              <ul className="divide-y divide-zinc-100">
                {gio.map((d) => (
                  <li key={d.MaSach} className="px-4 py-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-medium text-zinc-900">{d.TenSach}</div>
                        <div className="text-xs text-zinc-500">
                          {tien(d.GiaBan)} · còn {d.SoLuongTon}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="shrink-0 text-xs text-red-700 hover:underline"
                        onClick={() => xoaKhoiGio(d.MaSach)}
                      >
                        Bỏ
                      </button>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <ChonSoLuong giaTri={d.SoLuong} toiDa={d.SoLuongTon} onDoi={(n) => doiSoLuong(d.MaSach, n)} />
                      <span className="so font-medium">{tien(d.GiaBan * d.SoLuong)}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </The>

          <The tieuDe="Khách hàng">
            {khach ? (
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 font-medium text-zinc-900">
                    {khach.HoTen} <NhanHang hang={khach.Hang} />
                  </div>
                  <div className="text-sm text-zinc-500">
                    {khach.SDT} · {khach.DiemTichLuy} điểm
                  </div>
                </div>
                <Nut kieu="phu" co="nho" onClick={boChonKhach}>
                  Bỏ chọn
                </Nut>
              </div>
            ) : (
              <div className="space-y-3">
                <form onSubmit={timKhach} className="flex gap-2">
                  <ONhap
                    inputMode="numeric"
                    placeholder="Số điện thoại khách"
                    value={sdt}
                    onChange={(e) => {
                      setSdt(e.target.value.replace(/[^\d]/g, ''));
                      setTrangThaiTim('chua');
                      setLoiKhach('');
                    }}
                    maxLength={10}
                    aria-label="Số điện thoại khách"
                  />
                  <Nut type="submit" kieu="phu" dangXuLy={trangThaiTim === 'dangTim'} disabled={!sdt.trim()}>
                    Tìm
                  </Nut>
                </form>
                {trangThaiTim === 'khongThay' && (
                  <form onSubmit={themKhachMoi} className="space-y-2 rounded-md border border-zinc-200 bg-zinc-50 p-3">
                    <p className="text-sm text-zinc-700">
                      Chưa có khách với số <strong>{sdt}</strong>. Thêm khách mới:
                    </p>
                    <div className="flex gap-2">
                      <ONhap placeholder="Họ tên khách" value={tenKhachMoi} onChange={(e) => setTenKhachMoi(e.target.value)} aria-label="Họ tên khách mới" />
                      <Nut type="submit" dangXuLy={dangThemKhach}>
                        Thêm
                      </Nut>
                    </div>
                  </form>
                )}
                <ThongBao tone="loi">{loiKhach}</ThongBao>
                {trangThaiTim === 'chua' && !loiKhach && <p className="text-xs text-zinc-500">Không chọn khách thì hóa đơn tính cho khách vãng lai, không tích điểm.</p>}
              </div>
            )}
          </The>

          <The>
            <dl className="space-y-1.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-zinc-600">Số đầu sách</dt>
                <dd className="so">{gio.length}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-zinc-600">Điểm sẽ cộng</dt>
                <dd className="so">{khach ? (diem === null ? '…' : `${diem} điểm`) : 'Không tích điểm'}</dd>
              </div>
              <div className="flex items-baseline justify-between border-t border-zinc-200 pt-2">
                <dt className="font-semibold text-zinc-900">Tổng tiền</dt>
                <dd className="so text-lg font-semibold text-brand-800">{tien(tongTien)}</dd>
              </div>
            </dl>
            <ThongBao tone="loi" className="mt-3">
              {loiThanhToan}
            </ThongBao>
            <Nut className="mt-3 w-full" onClick={thanhToan} dangXuLy={dangThanhToan} disabled={gio.length === 0}>
              {dangThanhToan ? 'Đang lập hóa đơn...' : 'Thanh toán'}
            </Nut>
          </The>
        </div>
      </div>

      <HopThoai
        mo={Boolean(ketQua)}
        tieuDe={ketQua ? `Đã lập hóa đơn #${ketQua.MaHD}` : ''}
        onDong={() => setKetQua(null)}
        chan={
          <>
            <Nut kieu="phu" onClick={() => window.print()} disabled={!ketQua?.dong}>
              In hóa đơn
            </Nut>
            <Nut onClick={() => setKetQua(null)}>Lập hóa đơn mới</Nut>
          </>
        }
      >
        {ketQua && (
          <div className="space-y-3">
            {ketQua.khach && (
              <ThongBao tone="thanhCong" className="khong-in">
                Khách {ketQua.khach.HoTen} được cộng {ketQua.DiemCong} điểm.
              </ThongBao>
            )}
            {ketQua.dong ? (
              <HoaDonIn dong={ketQua.dong} choIn />
            ) : (
              <p className="text-sm text-zinc-600">
                Hóa đơn đã được lưu, tổng tiền {tien(ketQua.TongTien)}. Không tải được chi tiết để in, hãy xem lại ở trang Hóa đơn.
              </p>
            )}
          </div>
        )}
      </HopThoai>
    </div>
  );
}
