'use client';

import { useState } from 'react';
import { api } from '@/lib/api';
import { useTaiDuLieu } from '@/lib/hooks';
import { TEN_VAI_TRO, tien } from '@/lib/dinhDang';
import { usePhien } from '@/components/PhienDangNhap';
import {
  Bang, HopThoai, Nhan, Nut, OChon, ONhap, OSo, Td, Th, The, ThongBao, TieuDeTrang, TruongNhap, VungDuLieu, XacNhan,
} from '@/components/ui';

const CHUC_VU = ['QuanLy', 'BanHang', 'Kho'];

function OChucVu({ value, onChange }) {
  return (
    <OChon value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">Chọn chức vụ</option>
      {CHUC_VU.map((c) => (
        <option key={c} value={c}>
          {TEN_VAI_TRO[c]}
        </option>
      ))}
    </OChon>
  );
}

function FormNhanVien({ nhanVien, onXong, onDong }) {
  const laSua = Boolean(nhanVien?.MaNV);
  const [f, setF] = useState({
    HoTen: nhanVien?.HoTen || '',
    ChucVu: nhanVien?.ChucVu || '',
    Luong: nhanVien?.Luong ? String(nhanVien.Luong) : '',
    TenDangNhap: '',
    MatKhau: '',
  });
  const [dangGui, setDangGui] = useState(false);
  const [loi, setLoi] = useState('');
  const doi = (k) => (v) => setF((cu) => ({ ...cu, [k]: v }));

  async function gui(e) {
    e.preventDefault();
    if (dangGui) return;
    if (!f.HoTen.trim() || !f.ChucVu || !f.Luong || (!laSua && (!f.TenDangNhap.trim() || !f.MatKhau))) {
      setLoi('Vui lòng nhập đủ các trường');
      return;
    }
    setDangGui(true);
    setLoi('');
    try {
      const body = { HoTen: f.HoTen.trim(), ChucVu: f.ChucVu, Luong: Number(f.Luong) };
      const kq = laSua
        ? await api.put(`/nhanvien/${nhanVien.MaNV}`, body)
        : await api.post('/nhanvien', { ...body, TenDangNhap: f.TenDangNhap.trim(), MatKhau: f.MatKhau });
      onXong(kq, laSua);
    } catch (err) {
      setLoi(err.message);
      setDangGui(false);
    }
  }

  return (
    <HopThoai
      mo
      tieuDe={laSua ? `Sửa nhân viên #${nhanVien.MaNV}` : 'Thêm nhân viên'}
      onDong={onDong}
      khoaDong={dangGui}
      chan={
        <>
          <Nut kieu="phu" onClick={onDong} disabled={dangGui}>
            Hủy
          </Nut>
          <Nut type="submit" form="form-nv" dangXuLy={dangGui}>
            {laSua ? 'Lưu thay đổi' : 'Thêm nhân viên'}
          </Nut>
        </>
      }
    >
      <form id="form-nv" onSubmit={gui} className="grid gap-4 sm:grid-cols-2">
        <TruongNhap nhan="Họ tên" className="sm:col-span-2">
          <ONhap value={f.HoTen} onChange={(e) => doi('HoTen')(e.target.value)} autoFocus />
        </TruongNhap>
        <TruongNhap nhan="Chức vụ" goiY="Chức vụ cũng là vai trò khi đăng nhập">
          <OChucVu value={f.ChucVu} onChange={doi('ChucVu')} />
        </TruongNhap>
        <TruongNhap nhan="Lương (đ)">
          <OSo value={f.Luong} onChange={doi('Luong')} />
        </TruongNhap>
        {laSua ? (
          <p className="text-xs text-zinc-500 sm:col-span-2">Tên đăng nhập: {nhanVien.TenDangNhap}. Không đổi tài khoản ở đây.</p>
        ) : (
          <>
            <TruongNhap nhan="Tên đăng nhập" goiY="3–30 ký tự: chữ không dấu, số, dấu chấm, gạch dưới">
              <ONhap value={f.TenDangNhap} onChange={(e) => doi('TenDangNhap')(e.target.value)} autoComplete="off" />
            </TruongNhap>
            <TruongNhap nhan="Mật khẩu" goiY="Ít nhất 6 ký tự">
              <ONhap type="password" value={f.MatKhau} onChange={(e) => doi('MatKhau')(e.target.value)} autoComplete="new-password" />
            </TruongNhap>
          </>
        )}
        <ThongBao tone="loi" className="sm:col-span-2">
          {loi}
        </ThongBao>
      </form>
    </HopThoai>
  );
}

function TangLuong({ onXong }) {
  const [ChucVu, setChucVu] = useState('');
  const [PhanTram, setPhanTram] = useState('');
  const [dangGui, setDangGui] = useState(false);
  const [loi, setLoi] = useState('');

  async function gui(e) {
    e.preventDefault();
    if (dangGui) return;
    const pt = Number(String(PhanTram).replace(',', '.'));
    if (!ChucVu || !PhanTram || !Number.isFinite(pt)) {
      setLoi('Vui lòng chọn chức vụ và nhập phần trăm tăng');
      return;
    }
    setDangGui(true);
    setLoi('');
    try {
      const kq = await api.put('/nhanvien/tang-luong', { ChucVu, PhanTram: pt });
      onXong(`Đã tăng ${pt}% lương cho ${kq.SoNguoiDuocTang} nhân viên chức vụ ${TEN_VAI_TRO[ChucVu]}.`);
      setPhanTram('');
    } catch (err) {
      setLoi(err.message);
    } finally {
      setDangGui(false);
    }
  }

  return (
    <The tieuDe="Tăng lương theo chức vụ" moTa="Nếu một người vượt 50.000.000 đ thì không ai được tăng." className="self-start">
      <form onSubmit={gui} className="space-y-3">
        <TruongNhap nhan="Chức vụ">
          <OChucVu value={ChucVu} onChange={setChucVu} />
        </TruongNhap>
        <TruongNhap nhan="Tăng thêm (%)">
          <ONhap
            inputMode="decimal"
            value={PhanTram}
            onChange={(e) => setPhanTram(e.target.value.replace(/[^\d.,]/g, ''))}
            className="so"
            placeholder="Ví dụ 10"
          />
        </TruongNhap>
        <ThongBao tone="loi">{loi}</ThongBao>
        <Nut type="submit" dangXuLy={dangGui}>
          Tăng lương
        </Nut>
      </form>
    </The>
  );
}

export default function TrangNhanVien() {
  const { nhanVien: toi } = usePhien();
  const ds = useTaiDuLieu(async () => {
    const [nv, luong] = await Promise.all([api.get('/nhanvien'), api.get('/nhanvien/luong')]);
    const theoMa = new Map(luong.map((l) => [l.MaNV, l.Luong]));
    return nv.map((x) => ({ ...x, Luong: theoMa.get(x.MaNV) }));
  }, []);

  const [dangSua, setDangSua] = useState(null);
  const [dangXoa, setDangXoa] = useState(null);
  const [dangXuLyXoa, setDangXuLyXoa] = useState(false);
  const [loiXoa, setLoiXoa] = useState('');
  const [thongBao, setThongBao] = useState('');

  async function xoa() {
    if (dangXuLyXoa) return;
    setDangXuLyXoa(true);
    setLoiXoa('');
    try {
      await api.del(`/nhanvien/${dangXoa.MaNV}`);
      setThongBao(`Đã xóa nhân viên ${dangXoa.HoTen}.`);
      setDangXoa(null);
      ds.taiLai();
    } catch (err) {
      setLoiXoa(err.message);
    } finally {
      setDangXuLyXoa(false);
    }
  }

  const tongLuong = (ds.duLieu || []).reduce((t, x) => t + (x.Luong || 0), 0);

  return (
    <div>
      <TieuDeTrang tieuDe="Nhân viên" moTa="Nhân viên đã lập hóa đơn thì không xóa được." hanhDong={<Nut onClick={() => setDangSua({})}>Thêm nhân viên</Nut>} />

      <ThongBao tone="thanhCong" className="mb-4" onDong={() => setThongBao('')}>
        {thongBao}
      </ThongBao>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,1fr)]">
        <The tieuDe="Danh sách nhân viên" moTa={ds.duLieu ? `${ds.duLieu.length} người · tổng lương ${tien(tongLuong)}/tháng` : undefined} khongDem>
          <VungDuLieu
            dangTai={ds.dangTai}
            loi={ds.loi}
            onThuLai={ds.taiLai}
            rong={ds.duLieu?.length === 0}
            chuRong="Chưa có nhân viên"
          >
            <Bang>
              <thead>
                <tr>
                  <Th>Mã</Th>
                  <Th>Họ tên</Th>
                  <Th>Chức vụ</Th>
                  <Th>Tên đăng nhập</Th>
                  <Th so>Lương</Th>
                  <Th />
                </tr>
              </thead>
              <tbody>
                {(ds.duLieu || []).map((x) => (
                  <tr key={x.MaNV} className="hover:bg-zinc-50">
                    <Td>{x.MaNV}</Td>
                    <Td className="font-medium">
                      {x.HoTen} {x.MaNV === toi.MaNV && <Nhan tone="xanh">Bạn</Nhan>}
                    </Td>
                    <Td>{TEN_VAI_TRO[x.ChucVu] || x.ChucVu}</Td>
                    <Td className="text-zinc-600">{x.TenDangNhap}</Td>
                    <Td so>{tien(x.Luong)}</Td>
                    <Td>
                      <div className="flex justify-end gap-1">
                        <Nut kieu="nhat" co="nho" onClick={() => setDangSua(x)}>
                          Sửa
                        </Nut>
                        <Nut
                          kieu="nhatDo"
                          co="nho"
                          disabled={x.MaNV === toi.MaNV}
                          title={x.MaNV === toi.MaNV ? 'Không thể xóa tài khoản đang đăng nhập' : undefined}
                          onClick={() => {
                            setLoiXoa('');
                            setDangXoa(x);
                          }}
                        >
                          Xóa
                        </Nut>
                      </div>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </Bang>
          </VungDuLieu>
        </The>

        <TangLuong
          onXong={(tb) => {
            setThongBao(tb);
            ds.taiLai();
          }}
        />
      </div>

      {dangSua && (
        <FormNhanVien
          nhanVien={dangSua}
          onDong={() => setDangSua(null)}
          onXong={(kq, laSua) => {
            setDangSua(null);
            setThongBao(laSua ? `Đã cập nhật nhân viên ${kq.HoTen}.` : `Đã thêm nhân viên ${kq.HoTen}, tài khoản “${kq.TenDangNhap}”.`);
            ds.taiLai();
          }}
        />
      )}
      <XacNhan
        mo={Boolean(dangXoa)}
        tieuDe={`Xóa nhân viên ${dangXoa?.HoTen ?? ''}?`}
        noiDung="Tài khoản đăng nhập của nhân viên cũng bị xóa. Nhân viên đã lập hóa đơn sẽ không xóa được."
        chuNut="Xóa"
        dangXuLy={dangXuLyXoa}
        loi={loiXoa}
        onDongY={xoa}
        onHuy={() => setDangXoa(null)}
      />
    </div>
  );
}
