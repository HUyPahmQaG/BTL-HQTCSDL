'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';
import { useTaiDuLieu } from '@/lib/hooks';
import { tien } from '@/lib/dinhDang';
import { Bang, Nut, OChon, OSo, Td, Th, The, ThongBao, TieuDeTrang, VungDuLieu, DangTai } from '@/components/ui';

let demDong = 0;
const dongMoi = (MaSach = '', GiaNhap = '') => ({ khoa: ++demDong, MaSach: String(MaSach), SoLuong: '', GiaNhap: String(GiaNhap) });

function NoiDungNhapKho() {
  const thamSo = useSearchParams();
  const sach = useTaiDuLieu(() => api.get('/sach'), []);
  const [dong, setDong] = useState(() => [dongMoi()]);
  const [dangLuu, setDangLuu] = useState(false);
  const dangLuuRef = useRef(false);
  const [loi, setLoi] = useState('');
  const [thongBao, setThongBao] = useState('');
  const daDienSan = useRef(false);

  // Điền sẵn sách được chọn từ trang Tồn kho (?sach=1,2,3), giá nhập lấy giá hiện tại.
  useEffect(() => {
    if (daDienSan.current || !sach.duLieu) return;
    daDienSan.current = true;
    const ma = (thamSo.get('sach') || '')
      .split(',')
      .map((x) => Number(x))
      .filter((x) => Number.isInteger(x) && x > 0);
    const dsDien = ma.map((m) => sach.duLieu.find((s) => s.MaSach === m)).filter(Boolean);
    if (dsDien.length > 0) setDong(dsDien.map((s) => dongMoi(s.MaSach, s.GiaNhap)));
  }, [sach.duLieu, thamSo]);

  const timSach = (MaSach) => (sach.duLieu || []).find((s) => String(s.MaSach) === String(MaSach));

  function doiDong(khoa, truong, giaTri) {
    setLoi('');
    setDong((cu) =>
      cu.map((d) => {
        if (d.khoa !== khoa) return d;
        const moi = { ...d, [truong]: giaTri };
        // Chọn sách mới thì gợi ý giá nhập hiện tại
        if (truong === 'MaSach') {
          const s = timSach(giaTri);
          moi.GiaNhap = s ? String(s.GiaNhap) : '';
        }
        return moi;
      }),
    );
  }

  const tongTien = dong.reduce((t, d) => t + (Number(d.SoLuong) || 0) * (Number(d.GiaNhap) || 0), 0);

  async function luu() {
    if (dangLuuRef.current) return;
    setThongBao('');
    const chuaDu = dong.findIndex((d) => !d.MaSach || !d.SoLuong || !d.GiaNhap);
    if (chuaDu >= 0) {
      setLoi(`Dòng ${chuaDu + 1}: vui lòng chọn sách và nhập đủ số lượng, giá nhập`);
      return;
    }
    dangLuuRef.current = true;
    setDangLuu(true);
    setLoi('');
    try {
      const kq = await api.post('/kho/nhap', {
        ChiTiet: dong.map((d) => ({ MaSach: Number(d.MaSach), SoLuong: Number(d.SoLuong), GiaNhap: Number(d.GiaNhap) })),
      });
      setThongBao(`Đã nhập kho ${kq.SoDong} dòng, tổng giá trị ${tien(tongTien)}.`);
      setDong([dongMoi()]);
      sach.taiLai();
    } catch (err) {
      setLoi(err.message);
    } finally {
      dangLuuRef.current = false;
      setDangLuu(false);
    }
  }

  const daChonO = (khoa) => new Set(dong.filter((d) => d.khoa !== khoa && d.MaSach).map((d) => d.MaSach));

  return (
    <div>
      <TieuDeTrang
        tieuDe="Nhập kho"
        moTa="Nhập nhiều sách một lần. Tồn kho được cộng thêm và giá nhập mới được ghi lại. Một dòng sai thì cả phiếu không được lưu."
      />

      <ThongBao tone="thanhCong" className="mb-4" onDong={() => setThongBao('')}>
        {thongBao}
      </ThongBao>

      <The tieuDe="Phiếu nhập" khongDem>
        <VungDuLieu dangTai={sach.dangTai && !sach.duLieu} loi={sach.loi} onThuLai={sach.taiLai}>
          <Bang>
            <thead>
              <tr>
                <Th className="w-10">#</Th>
                <Th className="min-w-64">Sách</Th>
                <Th so>Tồn hiện tại</Th>
                <Th so>Giá bán</Th>
                <Th so className="w-32">Số lượng</Th>
                <Th so className="w-40">Giá nhập (đ)</Th>
                <Th so>Thành tiền</Th>
                <Th />
              </tr>
            </thead>
            <tbody>
              {dong.map((d, i) => {
                const s = timSach(d.MaSach);
                const khac = daChonO(d.khoa);
                const giaCao = s && d.GiaNhap && Number(d.GiaNhap) >= s.GiaBan;
                return (
                  <tr key={d.khoa}>
                    <Td className="text-zinc-500">{i + 1}</Td>
                    <Td>
                      <OChon value={d.MaSach} onChange={(e) => doiDong(d.khoa, 'MaSach', e.target.value)} aria-label={`Sách dòng ${i + 1}`}>
                        <option value="">Chọn sách</option>
                        {(sach.duLieu || []).map((x) => (
                          <option key={x.MaSach} value={x.MaSach} disabled={khac.has(String(x.MaSach))}>
                            {x.TenSach} · {x.TacGia}
                          </option>
                        ))}
                      </OChon>
                    </Td>
                    <Td so>{s ? s.SoLuongTon : ''}</Td>
                    <Td so>{s ? tien(s.GiaBan) : ''}</Td>
                    <Td>
                      <OSo value={d.SoLuong} onChange={(v) => doiDong(d.khoa, 'SoLuong', v)} aria-label={`Số lượng dòng ${i + 1}`} />
                    </Td>
                    <Td>
                      <OSo
                        value={d.GiaNhap}
                        onChange={(v) => doiDong(d.khoa, 'GiaNhap', v)}
                        aria-label={`Giá nhập dòng ${i + 1}`}
                        className={giaCao ? 'border-amber-500! bg-amber-50' : ''}
                        title={giaCao ? 'Giá nhập phải nhỏ hơn giá bán' : undefined}
                      />
                    </Td>
                    <Td so>{tien((Number(d.SoLuong) || 0) * (Number(d.GiaNhap) || 0))}</Td>
                    <Td className="text-right">
                      <Nut
                        kieu="nhatDo"
                        co="nho"
                        onClick={() => setDong((cu) => cu.filter((x) => x.khoa !== d.khoa))}
                        disabled={dong.length === 1}
                      >
                        Xóa
                      </Nut>
                    </Td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr>
                <Td colSpan={6} className="text-right font-semibold">
                  Tổng giá trị phiếu nhập
                </Td>
                <Td so className="font-semibold">
                  {tien(tongTien)}
                </Td>
                <Td />
              </tr>
            </tfoot>
          </Bang>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 p-3">
            <Nut kieu="phu" onClick={() => setDong((cu) => [...cu, dongMoi()])} disabled={dangLuu}>
              Thêm dòng
            </Nut>
            <Nut onClick={luu} dangXuLy={dangLuu}>
              {dangLuu ? 'Đang lưu...' : 'Lưu phiếu nhập'}
            </Nut>
          </div>
          {loi && (
            <div className="px-3 pb-3">
              <ThongBao tone="loi">{loi}</ThongBao>
            </div>
          )}
        </VungDuLieu>
      </The>
    </div>
  );
}

export default function TrangNhapKho() {
  return (
    <Suspense fallback={<DangTai />}>
      <NoiDungNhapKho />
    </Suspense>
  );
}
