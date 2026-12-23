'use client';

import { useState } from 'react';
import { api } from '@/lib/api';
import { useTaiDuLieu } from '@/lib/hooks';
import { tien } from '@/lib/dinhDang';
import { usePhien } from '@/components/PhienDangNhap';
import {
  Bang, HopThoai, Nhan, Nut, OChon, ONhap, OSo, Td, Th, The, ThongBao, TieuDeTrang, TruongNhap, VungDuLieu,
} from '@/components/ui';

function FormSach({ sach, theLoai, onXong, onDong }) {
  const laSua = Boolean(sach?.MaSach);
  const [f, setF] = useState({
    TenSach: sach?.TenSach || '',
    TacGia: sach?.TacGia || '',
    MaTL: sach?.MaTL ? String(sach.MaTL) : '',
    GiaNhap: sach?.GiaNhap ? String(sach.GiaNhap) : '',
    GiaBan: sach?.GiaBan ? String(sach.GiaBan) : '',
  });
  const [dangGui, setDangGui] = useState(false);
  const [loi, setLoi] = useState('');
  const doi = (truong) => (v) => setF((cu) => ({ ...cu, [truong]: v }));

  async function gui(e) {
    e.preventDefault();
    if (dangGui) return;
    if (!f.TenSach.trim() || !f.TacGia.trim() || !f.MaTL || !f.GiaBan || (!laSua && !f.GiaNhap)) {
      setLoi('Vui lòng nhập đủ các trường');
      return;
    }
    setDangGui(true);
    setLoi('');
    try {
      const body = { TenSach: f.TenSach.trim(), TacGia: f.TacGia.trim(), MaTL: Number(f.MaTL), GiaBan: Number(f.GiaBan) };
      const kq = laSua
        ? await api.put(`/sach/${sach.MaSach}`, body)
        : await api.post('/sach', { ...body, GiaNhap: Number(f.GiaNhap) });
      onXong(kq, laSua);
    } catch (err) {
      setLoi(err.message);
      setDangGui(false);
    }
  }

  return (
    <HopThoai
      mo
      tieuDe={laSua ? `Sửa sách #${sach.MaSach}` : 'Thêm sách'}
      onDong={onDong}
      khoaDong={dangGui}
      chan={
        <>
          <Nut kieu="phu" onClick={onDong} disabled={dangGui}>
            Hủy
          </Nut>
          <Nut type="submit" form="form-sach" dangXuLy={dangGui}>
            {laSua ? 'Lưu thay đổi' : 'Thêm sách'}
          </Nut>
        </>
      }
    >
      <form id="form-sach" onSubmit={gui} className="grid gap-4 sm:grid-cols-2">
        <TruongNhap nhan="Tên sách" className="sm:col-span-2">
          <ONhap value={f.TenSach} onChange={(e) => doi('TenSach')(e.target.value)} autoFocus />
        </TruongNhap>
        <TruongNhap nhan="Tác giả">
          <ONhap value={f.TacGia} onChange={(e) => doi('TacGia')(e.target.value)} />
        </TruongNhap>
        <TruongNhap nhan="Thể loại">
          <OChon value={f.MaTL} onChange={(e) => doi('MaTL')(e.target.value)}>
            <option value="">Chọn thể loại</option>
            {theLoai.map((t) => (
              <option key={t.MaTL} value={t.MaTL}>
                {t.TenTL}
              </option>
            ))}
          </OChon>
        </TruongNhap>
        {laSua ? (
          <TruongNhap nhan="Giá nhập hiện tại" goiY="Đổi giá nhập qua chức năng Nhập kho">
            <ONhap value={tien(sach.GiaNhap)} disabled className="so" />
          </TruongNhap>
        ) : (
          <TruongNhap nhan="Giá nhập (đ)">
            <OSo value={f.GiaNhap} onChange={doi('GiaNhap')} />
          </TruongNhap>
        )}
        <TruongNhap nhan="Giá bán (đ)" goiY="Phải lớn hơn giá nhập">
          <OSo value={f.GiaBan} onChange={doi('GiaBan')} />
        </TruongNhap>
        {!laSua && <p className="text-xs text-zinc-500 sm:col-span-2">Sách mới có tồn kho bằng 0. Dùng Nhập kho để thêm số lượng.</p>}
        {laSua && <p className="text-xs text-zinc-500 sm:col-span-2">Tồn kho hiện tại: {sach.SoLuongTon}. Không sửa tồn kho ở đây.</p>}
        <ThongBao tone="loi" className="sm:col-span-2">
          {loi}
        </ThongBao>
      </form>
    </HopThoai>
  );
}

function OTon({ so }) {
  if (so === 0) return <Nhan tone="do">Hết hàng</Nhan>;
  if (so < 10) return <span className="font-medium text-amber-700">{so}</span>;
  return so;
}

export default function TrangSach() {
  const { nhanVien } = usePhien();
  const laQuanLy = nhanVien.ChucVu === 'QuanLy';
  const theLoai = useTaiDuLieu(() => api.get('/theloai'), []);

  const trong = { ten: '', tacgia: '', matl: '' };
  const [boLoc, setBoLoc] = useState(trong);
  const [dieuKien, setDieuKien] = useState(trong);
  const ds = useTaiDuLieu(() => api.get('/sach', dieuKien), [dieuKien]);

  const [dangSua, setDangSua] = useState(null);
  const [thongBao, setThongBao] = useState('');
  const coGiaNhap = (ds.duLieu || []).some((s) => s.GiaNhap !== undefined);

  return (
    <div>
      <TieuDeTrang
        tieuDe="Sách"
        moTa="Tra cứu sách theo tên, tác giả, thể loại. Để trống ô nào thì bỏ qua điều kiện đó."
        hanhDong={laQuanLy && <Nut onClick={() => setDangSua({})} disabled={!theLoai.duLieu}>Thêm sách</Nut>}
      />

      <ThongBao tone="thanhCong" className="mb-4" onDong={() => setThongBao('')}>
        {thongBao}
      </ThongBao>

      <The khongDem>
        <form
          className="flex flex-wrap items-end gap-3 border-b border-zinc-200 p-3"
          onSubmit={(e) => {
            e.preventDefault();
            setDieuKien({ ...boLoc });
          }}
        >
          <TruongNhap nhan="Tên sách" className="w-56">
            <ONhap value={boLoc.ten} onChange={(e) => setBoLoc({ ...boLoc, ten: e.target.value })} />
          </TruongNhap>
          <TruongNhap nhan="Tác giả" className="w-48">
            <ONhap value={boLoc.tacgia} onChange={(e) => setBoLoc({ ...boLoc, tacgia: e.target.value })} />
          </TruongNhap>
          <TruongNhap nhan="Thể loại" className="w-48">
            <OChon value={boLoc.matl} onChange={(e) => setBoLoc({ ...boLoc, matl: e.target.value })}>
              <option value="">Tất cả</option>
              {(theLoai.duLieu || []).map((t) => (
                <option key={t.MaTL} value={t.MaTL}>
                  {t.TenTL}
                </option>
              ))}
            </OChon>
          </TruongNhap>
          <div className="flex gap-2">
            <Nut type="submit">Lọc</Nut>
            <Nut
              kieu="phu"
              onClick={() => {
                setBoLoc(trong);
                setDieuKien(trong);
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
          chuRong="Không tìm thấy sách phù hợp"
        >
          <div className="border-b border-zinc-100 px-3 py-2 text-xs text-zinc-500">{ds.duLieu?.length} đầu sách</div>
          <Bang>
            <thead>
              <tr>
                <Th>Mã</Th>
                <Th>Tên sách</Th>
                <Th>Tác giả</Th>
                <Th>Thể loại</Th>
                {coGiaNhap && <Th so>Giá nhập</Th>}
                <Th so>Giá bán</Th>
                <Th so>Tồn</Th>
                {laQuanLy && <Th />}
              </tr>
            </thead>
            <tbody>
              {(ds.duLieu || []).map((s) => (
                <tr key={s.MaSach} className="hover:bg-zinc-50">
                  <Td>{s.MaSach}</Td>
                  <Td className="font-medium">{s.TenSach}</Td>
                  <Td>{s.TacGia}</Td>
                  <Td>{s.TenTL}</Td>
                  {coGiaNhap && <Td so>{tien(s.GiaNhap)}</Td>}
                  <Td so>{tien(s.GiaBan)}</Td>
                  <Td so>
                    <OTon so={s.SoLuongTon} />
                  </Td>
                  {laQuanLy && (
                    <Td className="text-right">
                      <Nut kieu="nhat" co="nho" onClick={() => setDangSua(s)}>
                        Sửa
                      </Nut>
                    </Td>
                  )}
                </tr>
              ))}
            </tbody>
          </Bang>
        </VungDuLieu>
      </The>

      {dangSua && (
        <FormSach
          sach={dangSua}
          theLoai={theLoai.duLieu || []}
          onDong={() => setDangSua(null)}
          onXong={(kq, laSua) => {
            setDangSua(null);
            setThongBao(laSua ? `Đã cập nhật sách “${kq.TenSach}”.` : `Đã thêm sách “${kq.TenSach}” (mã ${kq.MaSach}).`);
            ds.taiLai();
          }}
        />
      )}
    </div>
  );
}
