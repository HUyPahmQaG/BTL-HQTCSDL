// Mảng kho: tra cứu sách, sách còn hàng, sắp hết, thêm/sửa sách, giá trị tồn, nhập kho.

const { layDb, giaoDich, maKeTiep, banSao, chua } = require('./_db');
const { LoiNghiepVu, LoiKhongTimThay } = require('../../loi');

const NGUONG_SAP_HET = 10;

function tenTheLoai(db, MaTL) {
  const tl = db.TheLoai.find((x) => x.MaTL === MaTL);
  return tl ? tl.TenTL : null;
}

function kemTheLoai(db, sach) {
  return { ...sach, TenTL: tenTheLoai(db, sach.MaTL) };
}

function kiemTraTheLoai(db, MaTL) {
  if (!db.TheLoai.some((x) => x.MaTL === MaTL)) {
    throw new LoiNghiepVu('Thể loại không tồn tại');
  }
}

// sp_TimKiemSach
/** Điều kiện bỏ trống (null) thì bỏ qua. Trả cả GiaNhap; tầng service ẩn GiaNhap với BanHang. */
async function timKiemSach(ctx, { ten = null, tacgia = null, matl = null } = {}) {
  const db = layDb();
  return db.Sach
    .filter((s) => (ten === null || chua(s.TenSach, ten))
      && (tacgia === null || chua(s.TacGia, tacgia))
      && (matl === null || s.MaTL === matl))
    .map((s) => kemTheLoai(db, s));
}

// vw_SachConHang
async function laySachConHang(ctx) {
  const db = layDb();
  return db.Sach
    .filter((s) => s.SoLuongTon > 0)
    .map(({ GiaNhap, ...s }) => kemTheLoai(db, s));
}

// vw_SachSapHet
async function laySachSapHet(ctx) {
  const db = layDb();
  return db.Sach
    .filter((s) => s.SoLuongTon < NGUONG_SAP_HET)
    .sort((a, b) => a.SoLuongTon - b.SoLuongTon || a.MaSach - b.MaSach)
    .map((s) => kemTheLoai(db, s));
}

// chưa có đối tượng CSDL (*): INSERT Sach, SoLuongTon = 0
async function themSach(ctx, { TenSach, TacGia, MaTL, GiaNhap, GiaBan }) {
  return giaoDich(async (db) => {
    kiemTraTheLoai(db, MaTL);
    if (!(GiaNhap > 0)) throw new LoiNghiepVu('Giá nhập phải lớn hơn 0');
    if (!(GiaBan > GiaNhap)) throw new LoiNghiepVu('Giá bán phải lớn hơn giá nhập');
    const sach = {
      MaSach: maKeTiep(db, 'Sach'), TenSach, TacGia, MaTL, GiaNhap, GiaBan, SoLuongTon: 0,
    };
    db.Sach.push(sach);
    return kemTheLoai(db, sach);
  });
}

// chưa có đối tượng CSDL (*): UPDATE Sach SET TenSach, TacGia, MaTL, GiaBan (không sửa tồn, giá nhập)
async function suaSach(ctx, MaSach, { TenSach, TacGia, MaTL, GiaBan }) {
  return giaoDich(async (db) => {
    const sach = db.Sach.find((x) => x.MaSach === MaSach);
    if (!sach) throw new LoiKhongTimThay('Không tìm thấy sách');
    kiemTraTheLoai(db, MaTL);
    if (!(GiaBan > sach.GiaNhap)) {
      throw new LoiNghiepVu(`Giá bán phải lớn hơn giá nhập hiện tại (${sach.GiaNhap.toLocaleString('vi-VN')} đ)`);
    }
    Object.assign(sach, { TenSach, TacGia, MaTL, GiaBan });
    return kemTheLoai(db, sach);
  });
}

// fn_GiaTriTonKho
/** Tổng GiaNhap × SoLuongTon của một thể loại; MaTL null thì tính toàn kho. */
async function tinhGiaTriTonKho(ctx, MaTL = null) {
  const db = layDb();
  return db.Sach
    .filter((s) => MaTL === null || s.MaTL === MaTL)
    .reduce((tong, s) => tong + s.GiaNhap * s.SoLuongTon, 0);
}

// sp_NhapKho
/** ChiTiet: [{ MaSach, SoLuong, GiaNhap }]. Một dòng sai thì hủy cả lần nhập. */
async function nhapKho(ctx, ChiTiet) {
  return giaoDich(async (db) => {
    const daGap = new Set();
    for (const [i, dong] of ChiTiet.entries()) {
      const thuTu = `Dòng ${i + 1}`;
      const sach = db.Sach.find((x) => x.MaSach === dong.MaSach);
      if (!sach) throw new LoiNghiepVu(`${thuTu}: sách không tồn tại`);
      if (daGap.has(sach.MaSach)) throw new LoiNghiepVu(`Sách "${sach.TenSach}" bị lặp trong phiếu nhập`);
      daGap.add(sach.MaSach);
      if (!(dong.SoLuong > 0)) throw new LoiNghiepVu(`${thuTu}: số lượng nhập phải lớn hơn 0`);
      if (!(dong.GiaNhap > 0)) throw new LoiNghiepVu(`${thuTu}: giá nhập phải lớn hơn 0`);
      if (dong.GiaNhap >= sach.GiaBan) {
        throw new LoiNghiepVu(
          `Giá nhập mới của "${sach.TenSach}" phải nhỏ hơn giá bán (${sach.GiaBan.toLocaleString('vi-VN')} đ). Đã hủy cả lần nhập.`,
        );
      }
      sach.SoLuongTon += dong.SoLuong;
      sach.GiaNhap = dong.GiaNhap;
    }
    return banSao({ SoDong: ChiTiet.length });
  });
}

module.exports = {
  timKiemSach, laySachConHang, laySachSapHet, themSach, suaSach, tinhGiaTriTonKho, nhapKho,
};
