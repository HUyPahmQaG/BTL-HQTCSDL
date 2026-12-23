'use client';

// Hiển thị một hóa đơn từ các dòng của GET /api/hoadon/:id (vw_HoaDonChiTiet).
// choIn = true thì gắn id="vung-in": khi gọi window.print() chỉ vùng này được in.

import { Bang, Td, Th } from './ui';
import { ngayGio, tien } from '@/lib/dinhDang';

export default function HoaDonIn({ dong, tongTien, choIn = false }) {
  if (!dong || dong.length === 0) return null;
  const dau = dong[0];
  const tong = tongTien ?? dau.TongTien ?? dong.reduce((t, d) => t + d.ThanhTien, 0);

  return (
    <div id={choIn ? 'vung-in' : undefined} className="text-sm text-zinc-800">
      <div className="mb-3 text-center">
        <div className="text-base font-semibold uppercase tracking-wide">Nhà sách</div>
        <div className="text-zinc-600">Hóa đơn bán hàng</div>
      </div>
      <dl className="mb-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
        <dt className="text-zinc-500">Số hóa đơn</dt>
        <dd className="font-medium">#{dau.MaHD}</dd>
        <dt className="text-zinc-500">Ngày lập</dt>
        <dd>{ngayGio(dau.NgayLap)}</dd>
        <dt className="text-zinc-500">Nhân viên</dt>
        <dd>{dau.TenNV}</dd>
        <dt className="text-zinc-500">Khách hàng</dt>
        <dd>{dau.TenKH ? `${dau.TenKH}${dau.SDT ? ` · ${dau.SDT}` : ''}` : 'Khách vãng lai'}</dd>
      </dl>
      <Bang>
        <thead>
          <tr>
            <Th className="w-10">STT</Th>
            <Th>Tên sách</Th>
            <Th so>SL</Th>
            <Th so>Đơn giá</Th>
            <Th so>Thành tiền</Th>
          </tr>
        </thead>
        <tbody>
          {dong.map((d, i) => (
            <tr key={d.MaSach}>
              <Td>{i + 1}</Td>
              <Td>{d.TenSach}</Td>
              <Td so>{d.SoLuong}</Td>
              <Td so>{tien(d.DonGia)}</Td>
              <Td so>{tien(d.ThanhTien)}</Td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <Td colSpan={4} className="text-right font-semibold">
              Tổng tiền
            </Td>
            <Td so className="font-semibold">
              {tien(tong)}
            </Td>
          </tr>
        </tfoot>
      </Bang>
      <p className="mt-4 text-center text-xs text-zinc-500">Cảm ơn quý khách. Hẹn gặp lại!</p>
    </div>
  );
}
