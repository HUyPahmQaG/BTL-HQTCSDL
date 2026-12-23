'use client';

import { useState } from 'react';
import { api } from '@/lib/api';
import { useTaiDuLieu } from '@/lib/hooks';
import { congNgay, laHomNay, ngayGio, ngayISO, tien } from '@/lib/dinhDang';
import { usePhien } from '@/components/PhienDangNhap';
import HoaDonIn from '@/components/HoaDonIn';
import {
  Bang, HopThoai, Nhan, Nut, ONgay, ONhap, Td, Th, The, ThongBao, TieuDeTrang, TruongNhap, VungDuLieu, XacNhan, ghep,
} from '@/components/ui';

function boLocMacDinh() {
  const homNay = ngayISO();
  return { tungay: congNgay(homNay, -30), denngay: homNay, sdt: '' };
}

export default function TrangHoaDon() {
  const { nhanVien } = usePhien();
  const laQuanLy = nhanVien.ChucVu === 'QuanLy';

  const [boLoc, setBoLoc] = useState(boLocMacDinh);
  const [dieuKien, setDieuKien] = useState(boLoc);
  const [loiLoc, setLoiLoc] = useState('');
  const ds = useTaiDuLieu(() => api.get('/hoadon', dieuKien), [dieuKien]);

  const [maChon, setMaChon] = useState(null);
  const chiTiet = useTaiDuLieu(async () => {
    if (!maChon) return null;
    const [dong, tong] = await Promise.all([api.get(`/hoadon/${maChon}`), api.get(`/hoadon/${maChon}/tong-tien`)]);
    return { dong, tongTien: tong.TongTien };
  }, [maChon]);

  const [moIn, setMoIn] = useState(false);
  const [moHuy, setMoHuy] = useState(false);
  const [dangHuy, setDangHuy] = useState(false);
  const [loiHuy, setLoiHuy] = useState('');
  const [thongBao, setThongBao] = useState('');

  function locDuLieu(e) {
    e.preventDefault();
    if (boLoc.tungay && boLoc.denngay && boLoc.tungay > boLoc.denngay) {
      setLoiLoc('Từ ngày không được sau đến ngày');
      return;
    }
    setLoiLoc('');
    setDieuKien({ ...boLoc });
  }

  function datLai() {
    const md = boLocMacDinh();
    setBoLoc(md);
    setDieuKien(md);
    setLoiLoc('');
  }

  async function huyHoaDon() {
    if (dangHuy) return;
    setDangHuy(true);
    setLoiHuy('');
    try {
      await api.del(`/hoadon/${maChon}`);
      setThongBao(`Đã hủy hóa đơn #${maChon}. Tồn kho và điểm của khách đã được hoàn lại.`);
      setMoHuy(false);
      setMaChon(null);
      ds.taiLai();
    } catch (err) {
      setLoiHuy(err.message);
    } finally {
      setDangHuy(false);
    }
  }

  const dong = chiTiet.duLieu?.dong;
  const duocHuy = laQuanLy && dong && dong.length > 0 && laHomNay(dong[0].NgayLap);
  const tongDanhSach = (ds.duLieu || []).reduce((t, h) => t + h.TongTien, 0);

  return (
    <div>
      <TieuDeTrang tieuDe="Hóa đơn" moTa="Tra cứu hóa đơn theo khoảng ngày và số điện thoại khách. Bấm vào một dòng để xem chi tiết." />

      <The className="mb-4">
        <form onSubmit={locDuLieu} className="flex flex-wrap items-end gap-3">
          <TruongNhap nhan="Từ ngày" className="w-40">
            <ONgay value={boLoc.tungay} onChange={(v) => setBoLoc({ ...boLoc, tungay: v })} />
          </TruongNhap>
          <TruongNhap nhan="Đến ngày" className="w-40">
            <ONgay value={boLoc.denngay} onChange={(v) => setBoLoc({ ...boLoc, denngay: v })} />
          </TruongNhap>
          <TruongNhap nhan="SĐT khách" className="w-48">
            <ONhap
              inputMode="numeric"
              placeholder="Một phần hoặc đủ số"
              value={boLoc.sdt}
              onChange={(e) => setBoLoc({ ...boLoc, sdt: e.target.value.replace(/[^\d]/g, '') })}
            />
          </TruongNhap>
          <div className="flex gap-2">
            <Nut type="submit">Lọc</Nut>
            <Nut kieu="phu" onClick={datLai}>
              Đặt lại
            </Nut>
          </div>
        </form>
        <ThongBao tone="loi" className="mt-3">
          {loiLoc}
        </ThongBao>
      </The>

      <ThongBao tone="thanhCong" className="mb-4" onDong={() => setThongBao('')}>
        {thongBao}
      </ThongBao>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <The
          tieuDe="Danh sách hóa đơn"
          moTa={ds.duLieu ? `${ds.duLieu.length} hóa đơn · tổng ${tien(tongDanhSach)}` : undefined}
          khongDem
        >
          <VungDuLieu
            dangTai={ds.dangTai}
            loi={ds.loi}
            onThuLai={ds.taiLai}
            rong={ds.duLieu?.length === 0}
            chuRong="Không có hóa đơn nào phù hợp bộ lọc"
          >
            <Bang>
              <thead>
                <tr>
                  <Th>Mã</Th>
                  <Th>Ngày lập</Th>
                  <Th>Nhân viên</Th>
                  <Th>Khách hàng</Th>
                  <Th so>Tổng tiền</Th>
                </tr>
              </thead>
              <tbody>
                {(ds.duLieu || []).map((h) => (
                  <tr
                    key={h.MaHD}
                    onClick={() => setMaChon(h.MaHD)}
                    className={ghep('cursor-pointer', maChon === h.MaHD ? 'bg-brand-50' : 'hover:bg-zinc-50')}
                  >
                    <Td className="font-medium">
                      <button type="button" className="hover:underline" onClick={() => setMaChon(h.MaHD)}>
                        #{h.MaHD}
                      </button>
                    </Td>
                    <Td className="whitespace-nowrap">
                      {ngayGio(h.NgayLap)} {laHomNay(h.NgayLap) && <Nhan tone="xanh">Hôm nay</Nhan>}
                    </Td>
                    <Td>{h.TenNV}</Td>
                    <Td>
                      {h.TenKH ? (
                        <>
                          <div>{h.TenKH}</div>
                          <div className="text-xs text-zinc-500">{h.SDT}</div>
                        </>
                      ) : (
                        <span className="text-zinc-500">Khách vãng lai</span>
                      )}
                    </Td>
                    <Td so>{tien(h.TongTien)}</Td>
                  </tr>
                ))}
              </tbody>
            </Bang>
          </VungDuLieu>
        </The>

        <div className="xl:sticky xl:top-20 xl:self-start">
          <The
            tieuDe={maChon ? `Chi tiết hóa đơn #${maChon}` : 'Chi tiết hóa đơn'}
            hanhDong={
              dong && (
                <>
                  <Nut kieu="phu" co="nho" onClick={() => setMoIn(true)}>
                    In
                  </Nut>
                  {duocHuy && (
                    <Nut
                      kieu="nguyHiem"
                      co="nho"
                      onClick={() => {
                        setLoiHuy('');
                        setMoHuy(true);
                      }}
                    >
                      Hủy hóa đơn
                    </Nut>
                  )}
                </>
              )
            }
          >
            {!maChon ? (
              <p className="py-8 text-center text-sm text-zinc-500">Chọn một hóa đơn ở danh sách để xem chi tiết.</p>
            ) : (
              <VungDuLieu dangTai={chiTiet.dangTai} loi={chiTiet.loi} onThuLai={chiTiet.taiLai}>
                <HoaDonIn dong={dong} tongTien={chiTiet.duLieu?.tongTien} />
                {laQuanLy && dong && !duocHuy && (
                  <p className="mt-3 text-xs text-zinc-500">Chỉ hủy được hóa đơn lập trong ngày hôm nay.</p>
                )}
              </VungDuLieu>
            )}
          </The>
        </div>
      </div>

      <HopThoai
        mo={moIn && Boolean(dong)}
        tieuDe={`In hóa đơn #${maChon}`}
        onDong={() => setMoIn(false)}
        chan={
          <>
            <Nut kieu="phu" onClick={() => setMoIn(false)}>
              Đóng
            </Nut>
            <Nut onClick={() => window.print()}>In</Nut>
          </>
        }
      >
        <HoaDonIn dong={dong} tongTien={chiTiet.duLieu?.tongTien} choIn />
      </HopThoai>

      <XacNhan
        mo={moHuy}
        tieuDe={`Hủy hóa đơn #${maChon}?`}
        noiDung={
          <>
            Hóa đơn sẽ bị xóa, số sách được trả lại kho và điểm đã cộng cho khách bị trừ lại. Thao tác này không hoàn tác được.
            {dong && <div className="mt-2 font-medium">Tổng tiền: {tien(chiTiet.duLieu?.tongTien)}</div>}
          </>
        }
        chuNut="Hủy hóa đơn"
        dangXuLy={dangHuy}
        loi={loiHuy}
        onDongY={huyHoaDon}
        onHuy={() => setMoHuy(false)}
      />
    </div>
  );
}
