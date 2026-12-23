'use client';

import { useState } from 'react';
import { api } from '@/lib/api';
import { useTaiDuLieu } from '@/lib/hooks';
import { ngayGio, tien } from '@/lib/dinhDang';
import { usePhien } from '@/components/PhienDangNhap';
import {
  Bang, HopThoai, NhanHang, Nut, OChon, ONhap, Tab, Td, Th, The, ThongBao, TieuDeTrang, TruongNhap, VungDuLieu,
} from '@/components/ui';

function FormKhach({ khach, onXong, onDong }) {
  const laSua = Boolean(khach?.MaKH);
  const [HoTen, setHoTen] = useState(khach?.HoTen || '');
  const [SDT, setSDT] = useState(khach?.SDT || '');
  const [dangGui, setDangGui] = useState(false);
  const [loi, setLoi] = useState('');

  async function gui(e) {
    e.preventDefault();
    if (dangGui) return;
    if (!HoTen.trim() || !SDT.trim()) {
      setLoi('Vui lòng nhập họ tên và số điện thoại');
      return;
    }
    setDangGui(true);
    setLoi('');
    try {
      const body = { HoTen: HoTen.trim(), SDT: SDT.trim() };
      const kq = laSua ? await api.put(`/khachhang/${khach.MaKH}`, body) : await api.post('/khachhang', body);
      onXong(kq, laSua);
    } catch (err) {
      setLoi(err.message);
      setDangGui(false);
    }
  }

  return (
    <HopThoai
      mo
      tieuDe={laSua ? `Sửa khách hàng #${khach.MaKH}` : 'Thêm khách hàng'}
      onDong={onDong}
      khoaDong={dangGui}
      chan={
        <>
          <Nut kieu="phu" onClick={onDong} disabled={dangGui}>
            Hủy
          </Nut>
          <Nut type="submit" form="form-khach" dangXuLy={dangGui}>
            {laSua ? 'Lưu thay đổi' : 'Thêm khách'}
          </Nut>
        </>
      }
    >
      <form id="form-khach" onSubmit={gui} className="space-y-4">
        <TruongNhap nhan="Họ tên">
          <ONhap value={HoTen} onChange={(e) => setHoTen(e.target.value)} autoFocus />
        </TruongNhap>
        <TruongNhap nhan="Số điện thoại" goiY="Đúng 10 chữ số, bắt đầu bằng 0">
          <ONhap inputMode="numeric" maxLength={10} value={SDT} onChange={(e) => setSDT(e.target.value.replace(/[^\d]/g, ''))} />
        </TruongNhap>
        <ThongBao tone="loi">{loi}</ThongBao>
      </form>
    </HopThoai>
  );
}

function LichSuMua({ khach, onDong }) {
  const ls = useTaiDuLieu(() => api.get(`/khachhang/${khach.MaKH}/lich-su`), [khach.MaKH]);
  const tong = (ls.duLieu || []).reduce((t, h) => t + h.TongTien, 0);
  return (
    <HopThoai mo tieuDe={`Lịch sử mua hàng: ${khach.HoTen}`} onDong={onDong} rong="max-w-2xl">
      <p className="mb-3 text-sm text-zinc-600">
        {khach.SDT} · {khach.DiemTichLuy} điểm · <NhanHang hang={khach.Hang} />
      </p>
      <VungDuLieu
        dangTai={ls.dangTai}
        loi={ls.loi}
        onThuLai={ls.taiLai}
        rong={ls.duLieu?.length === 0}
        chuRong="Khách chưa có hóa đơn nào"
      >
        <Bang>
          <thead>
            <tr>
              <Th>Mã HĐ</Th>
              <Th>Ngày lập</Th>
              <Th so>Số đầu sách</Th>
              <Th so>Tổng tiền</Th>
            </tr>
          </thead>
          <tbody>
            {(ls.duLieu || []).map((h) => (
              <tr key={h.MaHD}>
                <Td>#{h.MaHD}</Td>
                <Td>{ngayGio(h.NgayLap)}</Td>
                <Td so>{h.SoDauSach}</Td>
                <Td so>{tien(h.TongTien)}</Td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <Td colSpan={3} className="text-right font-semibold">
                Tổng chi tiêu
              </Td>
              <Td so className="font-semibold">
                {tien(tong)}
              </Td>
            </tr>
          </tfoot>
        </Bang>
      </VungDuLieu>
    </HopThoai>
  );
}

function GopKhach({ onXong, onDong }) {
  const ds = useTaiDuLieu(() => api.get('/khachhang'), []);
  const [MaKHGiu, setGiu] = useState('');
  const [MaKHBo, setBo] = useState('');
  const [dangGui, setDangGui] = useState(false);
  const [loi, setLoi] = useState('');
  const tim = (ma) => (ds.duLieu || []).find((k) => String(k.MaKH) === String(ma));
  const giu = tim(MaKHGiu);
  const bo = tim(MaKHBo);

  async function gui(e) {
    e.preventDefault();
    if (dangGui) return;
    if (!MaKHGiu || !MaKHBo) {
      setLoi('Vui lòng chọn cả hai khách');
      return;
    }
    setDangGui(true);
    setLoi('');
    try {
      const kq = await api.post('/khachhang/gop', { MaKHGiu: Number(MaKHGiu), MaKHBo: Number(MaKHBo) });
      onXong(kq, bo);
    } catch (err) {
      setLoi(err.message);
      setDangGui(false);
    }
  }

  const nhanKhach = (k) => `#${k.MaKH} · ${k.HoTen} · ${k.SDT} · ${k.DiemTichLuy} điểm`;

  return (
    <HopThoai
      mo
      tieuDe="Gộp hồ sơ khách hàng"
      onDong={onDong}
      khoaDong={dangGui}
      rong="max-w-xl"
      chan={
        <>
          <Nut kieu="phu" onClick={onDong} disabled={dangGui}>
            Hủy
          </Nut>
          <Nut type="submit" form="form-gop" kieu="nguyHiem" dangXuLy={dangGui} disabled={ds.dangTai}>
            Gộp khách
          </Nut>
        </>
      }
    >
      <VungDuLieu dangTai={ds.dangTai} loi={ds.loi} onThuLai={ds.taiLai}>
        <form id="form-gop" onSubmit={gui} className="space-y-4">
          <p className="text-sm text-zinc-600">
            Dùng khi một người có hai hồ sơ. Mọi hóa đơn và điểm của khách bị gộp sẽ chuyển sang khách giữ lại, sau đó hồ sơ bị gộp
            bị xóa.
          </p>
          <TruongNhap nhan="Khách giữ lại">
            <OChon value={MaKHGiu} onChange={(e) => setGiu(e.target.value)}>
              <option value="">Chọn khách</option>
              {(ds.duLieu || []).map((k) => (
                <option key={k.MaKH} value={k.MaKH}>
                  {nhanKhach(k)}
                </option>
              ))}
            </OChon>
          </TruongNhap>
          <TruongNhap nhan="Khách bị gộp (sẽ bị xóa)">
            <OChon value={MaKHBo} onChange={(e) => setBo(e.target.value)}>
              <option value="">Chọn khách</option>
              {(ds.duLieu || []).map((k) => (
                <option key={k.MaKH} value={k.MaKH}>
                  {nhanKhach(k)}
                </option>
              ))}
            </OChon>
          </TruongNhap>
          {giu && bo && giu.MaKH !== bo.MaKH && (
            <ThongBao tone="canhBao">
              Sau khi gộp, {giu.HoTen} ({giu.SDT}) sẽ có {giu.DiemTichLuy + bo.DiemTichLuy} điểm. Hồ sơ {bo.HoTen} ({bo.SDT}) bị xóa.
            </ThongBao>
          )}
          <ThongBao tone="loi">{loi}</ThongBao>
        </form>
      </VungDuLieu>
    </HopThoai>
  );
}

export default function TrangKhachHang() {
  const { nhanVien } = usePhien();
  const laQuanLy = nhanVien.ChucVu === 'QuanLy';
  const [tab, setTab] = useState('ds');

  const [boLoc, setBoLoc] = useState({ sdt: '', ten: '' });
  const [dieuKien, setDieuKien] = useState(boLoc);
  const ds = useTaiDuLieu(() => api.get('/khachhang', dieuKien), [dieuKien]);
  const thanThiet = useTaiDuLieu(() => api.get('/khachhang/than-thiet'), []);

  const [dangSua, setDangSua] = useState(null); // null | {} (thêm) | khách (sửa)
  const [xemLichSu, setXemLichSu] = useState(null);
  const [moGop, setMoGop] = useState(false);
  const [thongBao, setThongBao] = useState('');

  function taiLaiTatCa() {
    ds.taiLai();
    thanThiet.taiLai();
  }

  const nutHanhDong = (k) => (
    <div className="flex justify-end gap-1">
      <Nut kieu="nhat" co="nho" onClick={() => setXemLichSu(k)}>
        Lịch sử
      </Nut>
      <Nut kieu="nhat" co="nho" onClick={() => setDangSua(k)}>
        Sửa
      </Nut>
    </div>
  );

  return (
    <div>
      <TieuDeTrang
        tieuDe="Khách hàng"
        moTa="Tích điểm: mỗi 10.000 đ được 1 điểm. Từ 100 điểm hạng Bạc, từ 500 điểm hạng Vàng."
        hanhDong={
          <>
            {laQuanLy && (
              <Nut kieu="phu" onClick={() => setMoGop(true)}>
                Gộp khách
              </Nut>
            )}
            <Nut onClick={() => setDangSua({})}>Thêm khách</Nut>
          </>
        }
      />

      <ThongBao tone="thanhCong" className="mb-4" onDong={() => setThongBao('')}>
        {thongBao}
      </ThongBao>

      <Tab
        cacTab={[
          { ma: 'ds', nhan: 'Tất cả khách' },
          { ma: 'thanThiet', nhan: 'Khách thân thiết' },
        ]}
        dangChon={tab}
        onChon={setTab}
      />

      {tab === 'ds' && (
        <The khongDem>
          <form
            className="flex flex-wrap items-end gap-3 border-b border-zinc-200 p-3"
            onSubmit={(e) => {
              e.preventDefault();
              setDieuKien({ ...boLoc });
            }}
          >
            <TruongNhap nhan="Số điện thoại" className="w-48">
              <ONhap inputMode="numeric" value={boLoc.sdt} onChange={(e) => setBoLoc({ ...boLoc, sdt: e.target.value.replace(/[^\d]/g, '') })} />
            </TruongNhap>
            <TruongNhap nhan="Họ tên" className="w-60">
              <ONhap value={boLoc.ten} onChange={(e) => setBoLoc({ ...boLoc, ten: e.target.value })} />
            </TruongNhap>
            <div className="flex gap-2">
              <Nut type="submit">Tìm</Nut>
              <Nut
                kieu="phu"
                onClick={() => {
                  setBoLoc({ sdt: '', ten: '' });
                  setDieuKien({ sdt: '', ten: '' });
                }}
              >
                Đặt lại
              </Nut>
            </div>
          </form>
          <VungDuLieu
            dangTai={ds.dangTai}
            loi={ds.loi}
            onThuLai={ds.taiLai}
            rong={ds.duLieu?.length === 0}
            chuRong="Không tìm thấy khách hàng nào"
          >
            <Bang>
              <thead>
                <tr>
                  <Th>Mã</Th>
                  <Th>Họ tên</Th>
                  <Th>Số điện thoại</Th>
                  <Th so>Điểm</Th>
                  <Th>Hạng</Th>
                  <Th />
                </tr>
              </thead>
              <tbody>
                {(ds.duLieu || []).map((k) => (
                  <tr key={k.MaKH} className="hover:bg-zinc-50">
                    <Td>{k.MaKH}</Td>
                    <Td className="font-medium">{k.HoTen}</Td>
                    <Td>{k.SDT}</Td>
                    <Td so>{k.DiemTichLuy}</Td>
                    <Td>
                      <NhanHang hang={k.Hang} />
                    </Td>
                    <Td>{nutHanhDong(k)}</Td>
                  </tr>
                ))}
              </tbody>
            </Bang>
          </VungDuLieu>
        </The>
      )}

      {tab === 'thanThiet' && (
        <The tieuDe="Khách thân thiết" moTa="Khách có từ 100 điểm trở lên" khongDem>
          <VungDuLieu
            dangTai={thanThiet.dangTai}
            loi={thanThiet.loi}
            onThuLai={thanThiet.taiLai}
            rong={thanThiet.duLieu?.length === 0}
            chuRong="Chưa có khách thân thiết"
          >
            <Bang>
              <thead>
                <tr>
                  <Th>Mã</Th>
                  <Th>Họ tên</Th>
                  <Th>Số điện thoại</Th>
                  <Th>Hạng</Th>
                  <Th so>Điểm</Th>
                  <Th so>Số hóa đơn</Th>
                  <Th so>Tổng chi tiêu</Th>
                  <Th />
                </tr>
              </thead>
              <tbody>
                {(thanThiet.duLieu || []).map((k) => (
                  <tr key={k.MaKH} className="hover:bg-zinc-50">
                    <Td>{k.MaKH}</Td>
                    <Td className="font-medium">{k.HoTen}</Td>
                    <Td>{k.SDT}</Td>
                    <Td>
                      <NhanHang hang={k.Hang} />
                    </Td>
                    <Td so>{k.DiemTichLuy}</Td>
                    <Td so>{k.SoHoaDon}</Td>
                    <Td so>{tien(k.TongChiTieu)}</Td>
                    <Td>{nutHanhDong(k)}</Td>
                  </tr>
                ))}
              </tbody>
            </Bang>
          </VungDuLieu>
        </The>
      )}

      {dangSua && (
        <FormKhach
          khach={dangSua}
          onDong={() => setDangSua(null)}
          onXong={(kh, laSua) => {
            setDangSua(null);
            setThongBao(laSua ? `Đã cập nhật khách ${kh.HoTen}.` : `Đã thêm khách ${kh.HoTen} (${kh.SDT}).`);
            taiLaiTatCa();
          }}
        />
      )}
      {xemLichSu && <LichSuMua khach={xemLichSu} onDong={() => setXemLichSu(null)} />}
      {moGop && (
        <GopKhach
          onDong={() => setMoGop(false)}
          onXong={(kq, bo) => {
            setMoGop(false);
            setThongBao(
              `Đã gộp ${bo ? `${bo.HoTen} (${bo.SDT})` : 'khách'} vào ${kq.HoTen} (${kq.SDT}): chuyển ${kq.SoHoaDonChuyen} hóa đơn, hiện có ${kq.DiemTichLuy} điểm.`,
            );
            taiLaiTatCa();
          }}
        />
      )}
    </div>
  );
}
