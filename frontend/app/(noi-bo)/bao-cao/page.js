'use client';

import { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { api } from '@/lib/api';
import { useTaiDuLieu } from '@/lib/hooks';
import { chuoiNgay, ngayISO, soDem, tien } from '@/lib/dinhDang';
import { Bang, Nut, OChon, ONgay, ONhap, Td, Th, The, ThongBao, TieuDeTrang, TruongNhap, VungDuLieu } from '@/components/ui';

const MAU_COT = '#1f7a4d';
const MAU_LUOI = '#e4e4e7';
const MAU_CHU_PHU = '#71717a';

/** Nhãn trục tiền gọn: 0, 500 N, 1 tr, 1,5 tr */
function tienGon(n) {
  if (n >= 1e6) return `${(n / 1e6).toLocaleString('vi-VN', { maximumFractionDigits: 1 })} tr`;
  if (n >= 1e3) return `${(n / 1e3).toLocaleString('vi-VN', { maximumFractionDigits: 0 })} N`;
  return String(n);
}

function ChuGiaiDiChuot({ active, payload }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm shadow-sm">
      <div className="font-medium text-zinc-900">
        Tháng {d.Thang}/{d.Nam}
      </div>
      <div className="so text-left text-zinc-700">{tien(d.DoanhThu)}</div>
      <div className="text-xs text-zinc-500">{d.SoHoaDon} hóa đơn</div>
    </div>
  );
}

function DoanhThuTheoThang() {
  const dt = useTaiDuLieu(() => api.get('/baocao/doanh-thu'), []);
  const namNay = Number(ngayISO().slice(0, 4));
  const [nam, setNam] = useState(namNay);
  const [xemBang, setXemBang] = useState(false);

  const cacNam = useMemo(() => {
    const s = new Set((dt.duLieu || []).map((d) => d.Nam));
    s.add(namNay);
    return [...s].sort((a, b) => b - a);
  }, [dt.duLieu, namNay]);

  const duLieuNam = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => {
        const co = (dt.duLieu || []).find((d) => d.Nam === nam && d.Thang === i + 1);
        return { Thang: i + 1, Nam: nam, nhan: `T${i + 1}`, DoanhThu: co?.DoanhThu || 0, SoHoaDon: co?.SoHoaDon || 0 };
      }),
    [dt.duLieu, nam],
  );

  const tongNam = duLieuNam.reduce((t, d) => t + d.DoanhThu, 0);
  const soHDNam = duLieuNam.reduce((t, d) => t + d.SoHoaDon, 0);
  const cao = duLieuNam.reduce((m, d) => (d.DoanhThu > m.DoanhThu ? d : m), duLieuNam[0]);

  return (
    <The
      tieuDe="Doanh thu 12 tháng"
      moTa={`Năm ${nam}: ${tien(tongNam)} từ ${soDem(soHDNam)} hóa đơn`}
      hanhDong={
        <>
          <OChon value={nam} onChange={(e) => setNam(Number(e.target.value))} aria-label="Chọn năm" className="w-36">
            {cacNam.map((n) => (
              <option key={n} value={n}>
                Năm {n}
              </option>
            ))}
          </OChon>
          <Nut kieu="phu" co="nho" onClick={() => setXemBang((v) => !v)} aria-pressed={xemBang}>
            {xemBang ? 'Xem biểu đồ' : 'Xem dạng bảng'}
          </Nut>
        </>
      }
    >
      <VungDuLieu dangTai={dt.dangTai} loi={dt.loi} onThuLai={dt.taiLai}>
        {xemBang ? (
          <Bang>
            <thead>
              <tr>
                <Th>Tháng</Th>
                <Th so>Số hóa đơn</Th>
                <Th so>Doanh thu</Th>
              </tr>
            </thead>
            <tbody>
              {duLieuNam.map((d) => (
                <tr key={d.Thang}>
                  <Td>
                    Tháng {d.Thang}/{d.Nam}
                  </Td>
                  <Td so>{d.SoHoaDon}</Td>
                  <Td so>{tien(d.DoanhThu)}</Td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <Td className="font-semibold">Cả năm</Td>
                <Td so className="font-semibold">
                  {soHDNam}
                </Td>
                <Td so className="font-semibold">
                  {tien(tongNam)}
                </Td>
              </tr>
            </tfoot>
          </Bang>
        ) : tongNam === 0 ? (
          <p className="py-16 text-center text-sm text-zinc-500">Năm {nam} chưa có doanh thu</p>
        ) : (
          <div className="h-72 w-full" role="img" aria-label={`Biểu đồ cột doanh thu từng tháng năm ${nam}`}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={duLieuNam} margin={{ top: 24, right: 8, bottom: 0, left: 0 }}>
                <CartesianGrid vertical={false} stroke={MAU_LUOI} strokeWidth={1} />
                <XAxis dataKey="nhan" tickLine={false} axisLine={{ stroke: MAU_LUOI }} tick={{ fill: MAU_CHU_PHU, fontSize: 12 }} />
                <YAxis
                  tickFormatter={tienGon}
                  tickLine={false}
                  axisLine={false}
                  width={56}
                  tick={{ fill: MAU_CHU_PHU, fontSize: 12 }}
                />
                <Tooltip content={<ChuGiaiDiChuot />} cursor={{ fill: '#f4f4f5' }} />
                <Bar dataKey="DoanhThu" fill={MAU_COT} radius={[4, 4, 0, 0]} maxBarSize={24} isAnimationActive={false}>
                  <LabelList
                    dataKey="DoanhThu"
                    position="top"
                    content={({ x, y, width, value, index }) =>
                      duLieuNam[index]?.Thang === cao.Thang && value > 0 ? (
                        <text x={x + width / 2} y={y - 6} textAnchor="middle" fontSize={12} fill="#3f3f46">
                          {tienGon(value)}
                        </text>
                      ) : null
                    }
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </VungDuLieu>
    </The>
  );
}

function DoanhThuKhoang() {
  const homNay = ngayISO();
  const macDinh = { tungay: `${homNay.slice(0, 8)}01`, denngay: homNay };
  const [boLoc, setBoLoc] = useState(macDinh);
  const [dieuKien, setDieuKien] = useState(macDinh);
  const kq = useTaiDuLieu(() => api.get('/baocao/khoang', dieuKien), [dieuKien]);

  return (
    <The tieuDe="Doanh thu theo khoảng ngày" moTa="Tính cả ngày đầu và ngày cuối" khongDem>
      <form
        className="flex flex-wrap items-end gap-3 border-b border-zinc-200 p-3"
        onSubmit={(e) => {
          e.preventDefault();
          setDieuKien({ ...boLoc });
        }}
      >
        <TruongNhap nhan="Từ ngày" className="w-40">
          <ONgay value={boLoc.tungay} onChange={(v) => setBoLoc({ ...boLoc, tungay: v })} />
        </TruongNhap>
        <TruongNhap nhan="Đến ngày" className="w-40">
          <ONgay value={boLoc.denngay} onChange={(v) => setBoLoc({ ...boLoc, denngay: v })} />
        </TruongNhap>
        <Nut type="submit">Xem</Nut>
      </form>
      {kq.loi ? (
        <div className="p-3">
          <ThongBao tone="loi">{kq.loi}</ThongBao>
        </div>
      ) : (
        <VungDuLieu
          dangTai={kq.dangTai}
          rong={kq.duLieu?.ChiTiet.length === 0}
          chuRong={`Không có hóa đơn từ ${chuoiNgay(dieuKien.tungay)} đến ${chuoiNgay(dieuKien.denngay)}`}
        >
          <div className="max-h-96 overflow-y-auto">
            <Bang>
              <thead className="sticky top-0">
                <tr>
                  <Th>Ngày</Th>
                  <Th so>Số hóa đơn</Th>
                  <Th so>Doanh thu</Th>
                </tr>
              </thead>
              <tbody>
                {(kq.duLieu?.ChiTiet || []).map((d) => (
                  <tr key={d.Ngay}>
                    <Td>{chuoiNgay(d.Ngay)}</Td>
                    <Td so>{d.SoHoaDon}</Td>
                    <Td so>{tien(d.DoanhThu)}</Td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="sticky bottom-0 bg-brand-50">
                <tr>
                  <Td className="font-semibold">Tổng cộng</Td>
                  <Td so className="font-semibold">
                    {kq.duLieu?.TongSoHoaDon}
                  </Td>
                  <Td so className="font-semibold">
                    {tien(kq.duLieu?.TongDoanhThu)}
                  </Td>
                </tr>
              </tfoot>
            </Bang>
          </div>
        </VungDuLieu>
      )}
    </The>
  );
}

function SachBanChay() {
  const homNay = ngayISO();
  const [thang, setThang] = useState(Number(homNay.slice(5, 7)));
  const [nam, setNam] = useState(Number(homNay.slice(0, 4)));
  const kq = useTaiDuLieu(() => api.get('/baocao/ban-chay', { thang, nam }), [thang, nam]);
  const namHienTai = Number(homNay.slice(0, 4));

  return (
    <The
      tieuDe="Sách bán chạy"
      moTa="Top 10 theo số lượng bán trong tháng"
      hanhDong={
        <>
          <OChon value={thang} onChange={(e) => setThang(Number(e.target.value))} aria-label="Chọn tháng" className="w-36">
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i + 1} value={i + 1}>
                Tháng {i + 1}
              </option>
            ))}
          </OChon>
          <OChon value={nam} onChange={(e) => setNam(Number(e.target.value))} aria-label="Chọn năm" className="w-36">
            {[namHienTai, namHienTai - 1, namHienTai - 2].map((n) => (
              <option key={n} value={n}>
                Năm {n}
              </option>
            ))}
          </OChon>
        </>
      }
      khongDem
    >
      <VungDuLieu
        dangTai={kq.dangTai}
        loi={kq.loi}
        onThuLai={kq.taiLai}
        rong={kq.duLieu?.length === 0}
        chuRong={`Tháng ${thang}/${nam} chưa bán được sách nào`}
      >
        <Bang>
          <thead>
            <tr>
              <Th className="w-10">#</Th>
              <Th>Tên sách</Th>
              <Th>Tác giả</Th>
              <Th so>Số lượng bán</Th>
              <Th so>Doanh thu</Th>
            </tr>
          </thead>
          <tbody>
            {(kq.duLieu || []).map((s, i) => (
              <tr key={s.MaSach}>
                <Td className="text-zinc-500">{i + 1}</Td>
                <Td className="font-medium">{s.TenSach}</Td>
                <Td>{s.TacGia}</Td>
                <Td so>{s.TongSoLuong}</Td>
                <Td so>{tien(s.DoanhThu)}</Td>
              </tr>
            ))}
          </tbody>
        </Bang>
      </VungDuLieu>
    </The>
  );
}

export default function TrangBaoCao() {
  return (
    <div className="space-y-4">
      <TieuDeTrang tieuDe="Báo cáo" moTa="Doanh thu tính theo tổng tiền hóa đơn, theo giờ Việt Nam." />
      <DoanhThuTheoThang />
      <div className="grid gap-4 xl:grid-cols-2">
        <DoanhThuKhoang />
        <SachBanChay />
      </div>
    </div>
  );
}
