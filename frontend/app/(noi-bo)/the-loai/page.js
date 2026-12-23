'use client';

import { useState } from 'react';
import { api } from '@/lib/api';
import { useTaiDuLieu } from '@/lib/hooks';
import {
  Bang, HopThoai, Nut, OChon, ONhap, Td, Th, The, ThongBao, TieuDeTrang, TruongNhap, VungDuLieu, XacNhan,
} from '@/components/ui';

function SuaTheLoai({ theLoai, onXong, onDong }) {
  const [TenTL, setTenTL] = useState(theLoai.TenTL);
  const [dangGui, setDangGui] = useState(false);
  const [loi, setLoi] = useState('');

  async function gui(e) {
    e.preventDefault();
    if (dangGui) return;
    if (!TenTL.trim()) {
      setLoi('Vui lòng nhập tên thể loại');
      return;
    }
    setDangGui(true);
    setLoi('');
    try {
      onXong(await api.put(`/theloai/${theLoai.MaTL}`, { TenTL: TenTL.trim() }));
    } catch (err) {
      setLoi(err.message);
      setDangGui(false);
    }
  }

  return (
    <HopThoai
      mo
      tieuDe={`Sửa thể loại #${theLoai.MaTL}`}
      onDong={onDong}
      khoaDong={dangGui}
      chan={
        <>
          <Nut kieu="phu" onClick={onDong} disabled={dangGui}>
            Hủy
          </Nut>
          <Nut type="submit" form="form-sua-tl" dangXuLy={dangGui}>
            Lưu
          </Nut>
        </>
      }
    >
      <form id="form-sua-tl" onSubmit={gui} className="space-y-4">
        <TruongNhap nhan="Tên thể loại">
          <ONhap value={TenTL} onChange={(e) => setTenTL(e.target.value)} autoFocus />
        </TruongNhap>
        <ThongBao tone="loi">{loi}</ThongBao>
      </form>
    </HopThoai>
  );
}

function ChuyenTheLoai({ theLoai, dsTheLoai, onXong, onDong }) {
  const [MaTLMoi, setMaTLMoi] = useState('');
  const [dangGui, setDangGui] = useState(false);
  const [loi, setLoi] = useState('');
  const dich = dsTheLoai.find((t) => String(t.MaTL) === MaTLMoi);

  async function gui(e) {
    e.preventDefault();
    if (dangGui) return;
    if (!MaTLMoi) {
      setLoi('Vui lòng chọn thể loại mới');
      return;
    }
    setDangGui(true);
    setLoi('');
    try {
      const kq = await api.post('/theloai/chuyen', { MaTLCu: theLoai.MaTL, MaTLMoi: Number(MaTLMoi) });
      onXong(kq, dich);
    } catch (err) {
      setLoi(err.message);
      setDangGui(false);
    }
  }

  return (
    <HopThoai
      mo
      tieuDe={`Chuyển sách của “${theLoai.TenTL}”`}
      onDong={onDong}
      khoaDong={dangGui}
      chan={
        <>
          <Nut kieu="phu" onClick={onDong} disabled={dangGui}>
            Hủy
          </Nut>
          <Nut type="submit" form="form-chuyen-tl" kieu="nguyHiem" dangXuLy={dangGui}>
            Chuyển và xóa thể loại cũ
          </Nut>
        </>
      }
    >
      <form id="form-chuyen-tl" onSubmit={gui} className="space-y-4">
        <p className="text-sm text-zinc-600">
          Toàn bộ {theLoai.SoDauSach} đầu sách của “{theLoai.TenTL}” sẽ chuyển sang thể loại mới, sau đó thể loại “{theLoai.TenTL}” bị
          xóa.
        </p>
        <TruongNhap nhan="Chuyển sang thể loại">
          <OChon value={MaTLMoi} onChange={(e) => setMaTLMoi(e.target.value)}>
            <option value="">Chọn thể loại</option>
            {dsTheLoai
              .filter((t) => t.MaTL !== theLoai.MaTL)
              .map((t) => (
                <option key={t.MaTL} value={t.MaTL}>
                  {t.TenTL} ({t.SoDauSach} đầu sách)
                </option>
              ))}
          </OChon>
        </TruongNhap>
        <ThongBao tone="loi">{loi}</ThongBao>
      </form>
    </HopThoai>
  );
}

export default function TrangTheLoai() {
  const ds = useTaiDuLieu(() => api.get('/theloai'), []);
  const [tenMoi, setTenMoi] = useState('');
  const [dangThem, setDangThem] = useState(false);
  const [loiThem, setLoiThem] = useState('');
  const [thongBao, setThongBao] = useState('');

  const [dangSua, setDangSua] = useState(null);
  const [dangChuyen, setDangChuyen] = useState(null);
  const [dangXoa, setDangXoa] = useState(null);
  const [dangXuLyXoa, setDangXuLyXoa] = useState(false);
  const [loiXoa, setLoiXoa] = useState('');

  async function them(e) {
    e.preventDefault();
    if (dangThem) return;
    if (!tenMoi.trim()) {
      setLoiThem('Vui lòng nhập tên thể loại');
      return;
    }
    setDangThem(true);
    setLoiThem('');
    try {
      const kq = await api.post('/theloai', { TenTL: tenMoi.trim() });
      setThongBao(`Đã thêm thể loại “${kq.TenTL}”.`);
      setTenMoi('');
      ds.taiLai();
    } catch (err) {
      setLoiThem(err.message);
    } finally {
      setDangThem(false);
    }
  }

  async function xoa() {
    if (dangXuLyXoa) return;
    setDangXuLyXoa(true);
    setLoiXoa('');
    try {
      await api.del(`/theloai/${dangXoa.MaTL}`);
      setThongBao(`Đã xóa thể loại “${dangXoa.TenTL}”.`);
      setDangXoa(null);
      ds.taiLai();
    } catch (err) {
      setLoiXoa(err.message);
    } finally {
      setDangXuLyXoa(false);
    }
  }

  return (
    <div>
      <TieuDeTrang tieuDe="Thể loại" moTa="Thể loại còn sách thì không xóa được. Hãy chuyển sách sang thể loại khác trước." />

      <ThongBao tone="thanhCong" className="mb-4" onDong={() => setThongBao('')}>
        {thongBao}
      </ThongBao>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <The tieuDe="Danh sách thể loại" khongDem>
          <VungDuLieu
            dangTai={ds.dangTai}
            loi={ds.loi}
            onThuLai={ds.taiLai}
            rong={ds.duLieu?.length === 0}
            chuRong="Chưa có thể loại nào"
          >
            <Bang>
              <thead>
                <tr>
                  <Th>Mã</Th>
                  <Th>Tên thể loại</Th>
                  <Th so>Số đầu sách</Th>
                  <Th />
                </tr>
              </thead>
              <tbody>
                {(ds.duLieu || []).map((t) => (
                  <tr key={t.MaTL} className="hover:bg-zinc-50">
                    <Td>{t.MaTL}</Td>
                    <Td className="font-medium">{t.TenTL}</Td>
                    <Td so>{t.SoDauSach}</Td>
                    <Td>
                      <div className="flex justify-end gap-1">
                        <Nut kieu="nhat" co="nho" onClick={() => setDangSua(t)}>
                          Sửa
                        </Nut>
                        <Nut kieu="nhat" co="nho" onClick={() => setDangChuyen(t)} disabled={(ds.duLieu || []).length < 2}>
                          Chuyển sách
                        </Nut>
                        <Nut
                          kieu="nhatDo"
                          co="nho"
                          onClick={() => {
                            setLoiXoa('');
                            setDangXoa(t);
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

        <The tieuDe="Thêm thể loại" className="self-start">
          <form onSubmit={them} className="space-y-3">
            <TruongNhap nhan="Tên thể loại">
              <ONhap value={tenMoi} onChange={(e) => setTenMoi(e.target.value)} />
            </TruongNhap>
            <ThongBao tone="loi">{loiThem}</ThongBao>
            <Nut type="submit" dangXuLy={dangThem}>
              Thêm
            </Nut>
          </form>
        </The>
      </div>

      {dangSua && (
        <SuaTheLoai
          theLoai={dangSua}
          onDong={() => setDangSua(null)}
          onXong={(kq) => {
            setDangSua(null);
            setThongBao(`Đã đổi tên thể loại thành “${kq.TenTL}”.`);
            ds.taiLai();
          }}
        />
      )}
      {dangChuyen && (
        <ChuyenTheLoai
          theLoai={dangChuyen}
          dsTheLoai={ds.duLieu || []}
          onDong={() => setDangChuyen(null)}
          onXong={(kq, dich) => {
            setThongBao(`Đã chuyển ${kq.SoSachChuyen} đầu sách sang “${dich?.TenTL}” và xóa thể loại “${dangChuyen.TenTL}”.`);
            setDangChuyen(null);
            ds.taiLai();
          }}
        />
      )}
      <XacNhan
        mo={Boolean(dangXoa)}
        tieuDe={`Xóa thể loại “${dangXoa?.TenTL ?? ''}”?`}
        noiDung={
          dangXoa?.SoDauSach > 0
            ? `Thể loại này còn ${dangXoa.SoDauSach} đầu sách nên hệ thống sẽ từ chối xóa. Hãy dùng “Chuyển sách” trước.`
            : 'Thể loại sẽ bị xóa vĩnh viễn.'
        }
        chuNut="Xóa"
        dangXuLy={dangXuLyXoa}
        loi={loiXoa}
        onDongY={xoa}
        onHuy={() => setDangXoa(null)}
      />
    </div>
  );
}
