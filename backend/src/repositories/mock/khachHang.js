// Mảng khachHang: danh sách, thêm, sửa, khách thân thiết, lịch sử mua, gộp khách.

const { layDb, giaoDich, maKeTiep, banSao, chua, hangKhach } = require('./_db');
const { LoiNghiepVu, LoiKhongTimThay } = require('../../loi');

const NGUONG_THAN_THIET = 100;

function kiemTraSDT(db, SDT, boQuaMaKH = null) {
  if (!/^0\d{9}$/.test(SDT)) {
    throw new LoiNghiepVu('Số điện thoại phải gồm đúng 10 chữ số và bắt đầu bằng 0');
  }
  const trung = db.KhachHang.find((k) => k.SDT === SDT && k.MaKH !== boQuaMaKH);
  if (trung) {
    throw new LoiNghiepVu(`Số điện thoại ${SDT} đã được dùng cho khách ${trung.HoTen} (mã ${trung.MaKH})`);
  }
}

function kemHang(k) {
  return { ...k, Hang: hangKhach(k.DiemTichLuy) };
}

// chưa có đối tượng CSDL (*): SELECT KhachHang theo SĐT, tên
async function layDanhSachKhachHang(ctx, { sdt = null, ten = null } = {}) {
  return layDb().KhachHang
    .filter((k) => (sdt === null || k.SDT.includes(sdt)) && (ten === null || chua(k.HoTen, ten)))
    .map(kemHang);
}

// sp_ThemKhachHang
async function themKhachHang(ctx, { HoTen, SDT }) {
  return giaoDich(async (db) => {
    kiemTraSDT(db, SDT);
    const kh = { MaKH: maKeTiep(db, 'KhachHang'), HoTen, SDT, DiemTichLuy: 0 };
    db.KhachHang.push(kh);
    return kemHang(kh);
  });
}

// sp_CapNhatKhachHang
async function capNhatKhachHang(ctx, MaKH, { HoTen, SDT }) {
  return giaoDich(async (db) => {
    const kh = db.KhachHang.find((k) => k.MaKH === MaKH);
    if (!kh) throw new LoiKhongTimThay('Không tìm thấy khách hàng');
    kiemTraSDT(db, SDT, MaKH);
    kh.HoTen = HoTen;
    kh.SDT = SDT;
    return kemHang(kh);
  });
}

// vw_KhachHangThanThiet
async function layKhachThanThiet(ctx) {
  const db = layDb();
  return db.KhachHang
    .filter((k) => k.DiemTichLuy >= NGUONG_THAN_THIET)
    .map((k) => {
      const hoaDon = db.HoaDon.filter((hd) => hd.MaKH === k.MaKH);
      return {
        ...kemHang(k),
        SoHoaDon: hoaDon.length,
        TongChiTieu: hoaDon.reduce((t, hd) => t + hd.TongTien, 0),
      };
    })
    .sort((a, b) => b.DiemTichLuy - a.DiemTichLuy);
}

// fn_LichSuMuaHang
/** Trả null nếu không có khách (service đổi thành 404). */
async function layLichSuMuaHang(ctx, MaKH) {
  const db = layDb();
  if (!db.KhachHang.some((k) => k.MaKH === MaKH)) return null;
  return db.HoaDon
    .filter((hd) => hd.MaKH === MaKH)
    .sort((a, b) => b.NgayLap.localeCompare(a.NgayLap))
    .map((hd) => ({
      MaHD: hd.MaHD,
      NgayLap: hd.NgayLap,
      TongTien: hd.TongTien,
      SoDauSach: db.ChiTietHoaDon.filter((ct) => ct.MaHD === hd.MaHD).length,
    }));
}

// sp_GopKhachHang
/** Chuyển hóa đơn và cộng điểm của khách bị bỏ sang khách giữ lại, rồi xóa khách bị bỏ. */
async function gopKhachHang(ctx, MaKHGiu, MaKHBo) {
  return giaoDich(async (db) => {
    if (MaKHGiu === MaKHBo) throw new LoiNghiepVu('Khách giữ lại và khách bị gộp phải khác nhau');
    const giu = db.KhachHang.find((k) => k.MaKH === MaKHGiu);
    const bo = db.KhachHang.find((k) => k.MaKH === MaKHBo);
    if (!giu) throw new LoiNghiepVu(`Không tồn tại khách hàng mã ${MaKHGiu}`);
    if (!bo) throw new LoiNghiepVu(`Không tồn tại khách hàng mã ${MaKHBo}`);
    let soHoaDon = 0;
    db.HoaDon.forEach((hd) => {
      if (hd.MaKH === MaKHBo) {
        hd.MaKH = MaKHGiu;
        soHoaDon += 1;
      }
    });
    giu.DiemTichLuy += bo.DiemTichLuy;
    db.KhachHang = db.KhachHang.filter((k) => k.MaKH !== MaKHBo);
    return banSao({ ...kemHang(giu), SoHoaDonChuyen: soHoaDon });
  });
}

module.exports = {
  layDanhSachKhachHang, themKhachHang, capNhatKhachHang, layKhachThanThiet, layLichSuMuaHang, gopKhachHang,
};
