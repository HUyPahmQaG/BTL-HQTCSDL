'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api } from '@/lib/api';
import { useTaiDuLieu } from '@/lib/hooks';
import { tien } from '@/lib/dinhDang';
import { Bang, Nhan, Nut, Td, Th, The, TieuDeTrang, VungDuLieu } from '@/components/ui';

export default function TrangTonKho() {
  const router = useRouter();
  const sapHet = useTaiDuLieu(() => api.get('/sach/sap-het'), []);
  const giaTri = useTaiDuLieu(async () => {
    const theLoai = await api.get('/theloai');
    const [toanKho, ...tungLoai] = await Promise.all([
      api.get('/kho/gia-tri'),
      ...theLoai.map((t) => api.get('/kho/gia-tri', { matl: t.MaTL })),
    ]);
    return {
      toanKho: toanKho.GiaTri,
      theLoai: theLoai.map((t, i) => ({ ...t, GiaTri: tungLoai[i].GiaTri })),
    };
  }, []);

  const [daChon, setDaChon] = useState(() => new Set());
  const ds = sapHet.duLieu || [];
  const chonHet = ds.length > 0 && ds.every((s) => daChon.has(s.MaSach));

  function doiChon(MaSach) {
    setDaChon((cu) => {
      const moi = new Set(cu);
      if (moi.has(MaSach)) moi.delete(MaSach);
      else moi.add(MaSach);
      return moi;
    });
  }

  function chuyenSangNhapKho() {
    const ma = ds.filter((s) => daChon.has(s.MaSach)).map((s) => s.MaSach);
    router.push(`/nhap-kho?sach=${ma.join(',')}`);
  }

  return (
    <div>
      <TieuDeTrang tieuDe="Tồn kho" moTa="Theo dõi sách sắp hết hàng (tồn dưới 10) và giá trị hàng tồn theo giá nhập." />

      <div className="grid gap-4 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <The
          tieuDe="Sách sắp hết hàng"
          moTa="Chọn sách rồi bấm nút để chuyển sang Nhập kho với các sách đã điền sẵn"
          hanhDong={
            <Nut onClick={chuyenSangNhapKho} disabled={daChon.size === 0}>
              Nhập kho {daChon.size > 0 ? `${daChon.size} sách đã chọn` : ''}
            </Nut>
          }
          khongDem
        >
          <VungDuLieu
            dangTai={sapHet.dangTai}
            loi={sapHet.loi}
            onThuLai={sapHet.taiLai}
            rong={ds.length === 0}
            chuRong="Tất cả sách đủ hàng"
          >
            <Bang>
              <thead>
                <tr>
                  <Th className="w-10">
                    <input
                      type="checkbox"
                      aria-label="Chọn tất cả"
                      checked={chonHet}
                      onChange={() => setDaChon(chonHet ? new Set() : new Set(ds.map((s) => s.MaSach)))}
                      className="h-4 w-4 accent-brand-700"
                    />
                  </Th>
                  <Th>Tên sách</Th>
                  <Th>Thể loại</Th>
                  <Th so>Tồn</Th>
                  <Th so>Giá nhập</Th>
                  <Th so>Giá bán</Th>
                </tr>
              </thead>
              <tbody>
                {ds.map((s) => (
                  <tr key={s.MaSach} className="cursor-pointer hover:bg-zinc-50" onClick={() => doiChon(s.MaSach)}>
                    <Td>
                      <input
                        type="checkbox"
                        aria-label={`Chọn ${s.TenSach}`}
                        checked={daChon.has(s.MaSach)}
                        onChange={() => doiChon(s.MaSach)}
                        onClick={(e) => e.stopPropagation()}
                        className="h-4 w-4 accent-brand-700"
                      />
                    </Td>
                    <Td>
                      <div className="font-medium">{s.TenSach}</div>
                      <div className="text-xs text-zinc-500">{s.TacGia}</div>
                    </Td>
                    <Td>{s.TenTL}</Td>
                    <Td so>{s.SoLuongTon === 0 ? <Nhan tone="do">Hết hàng</Nhan> : <span className="font-medium text-amber-700">{s.SoLuongTon}</span>}</Td>
                    <Td so>{tien(s.GiaNhap)}</Td>
                    <Td so>{tien(s.GiaBan)}</Td>
                  </tr>
                ))}
              </tbody>
            </Bang>
          </VungDuLieu>
        </The>

        <The tieuDe="Giá trị tồn kho" moTa="Tổng giá nhập × số lượng tồn" khongDem>
          <VungDuLieu dangTai={giaTri.dangTai} loi={giaTri.loi} onThuLai={giaTri.taiLai}>
            <Bang>
              <thead>
                <tr>
                  <Th>Thể loại</Th>
                  <Th so>Số đầu sách</Th>
                  <Th so>Giá trị tồn</Th>
                </tr>
              </thead>
              <tbody>
                {(giaTri.duLieu?.theLoai || []).map((t) => (
                  <tr key={t.MaTL}>
                    <Td>{t.TenTL}</Td>
                    <Td so>{t.SoDauSach}</Td>
                    <Td so>{tien(t.GiaTri)}</Td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-brand-50">
                  <Td className="font-semibold">Toàn kho</Td>
                  <Td so className="font-semibold">
                    {(giaTri.duLieu?.theLoai || []).reduce((t, x) => t + x.SoDauSach, 0)}
                  </Td>
                  <Td so className="font-semibold">
                    {tien(giaTri.duLieu?.toanKho)}
                  </Td>
                </tr>
              </tfoot>
            </Bang>
          </VungDuLieu>
        </The>
      </div>
    </div>
  );
}
