// Mảng hoaDon: tra cứu, xem chi tiết, tính tổng tiền, hủy hóa đơn.

const { layDb, giaoDich, banSao, diemQuyDoi } = require('./_db');
const { LoiNghiepVu, LoiKhongTimThay } = require('../../loi');
const { ngayVN, homNayVN } = require('../../utils/thoiGian');

function tenNhanVien(db, MaNV) {
  const nv = db.NhanVien.find((x) => x.MaNV === MaNV);
  return nv ? nv.HoTen : null;
}

function timKhach(db, MaKH) {
  return MaKH === null ? null : db.KhachHang.find((k) => k.MaKH === MaKH) || null;
}

// sp_TraCuuHoaDon
/** tungay, denngay dạng 'YYYY-MM-DD' (giờ VN), tính cả hai đầu; sdt lọc theo SĐT khách chứa chuỗi. */
async function traCuuHoaDon(ctx, { tungay = null, denngay = null, sdt = null } = {}) {
  const db = layDb();
  return db.HoaDon
    .filter((hd) => {
      const ngay = ngayVN(hd.NgayLap);
      if (tungay !== null && ngay < tungay) return false;
      if (denngay !== null && ngay > denngay) return false;
      if (sdt !== null) {
        const kh = timKhach(db, hd.MaKH);
        if (!kh || !kh.SDT.includes(sdt)) return false;
      }
      return true;
    })
    .sort((a, b) => b.NgayLap.localeCompare(a.NgayLap) || b.MaHD - a.MaHD)
    .map((hd) => {
      const kh = timKhach(db, hd.MaKH);
      return {
        MaHD: hd.MaHD,
        NgayLap: hd.NgayLap,
        MaNV: hd.MaNV,
        TenNV: tenNhanVien(db, hd.MaNV),
        MaKH: hd.MaKH,
        TenKH: kh ? kh.HoTen : null,
        SDT: kh ? kh.SDT : null,
        TongTien: hd.TongTien,
      };
    });
}

// vw_HoaDonChiTiet
/** Mỗi dòng là một sách trong hóa đơn. Trả [] nếu không có hóa đơn (service đổi thành 404). */
async function layChiTietHoaDon(ctx, MaHD) {
  const db = layDb();
  const hd = db.HoaDon.find((x) => x.MaHD === MaHD);
  if (!hd) return [];
  const kh = timKhach(db, hd.MaKH);
  return db.ChiTietHoaDon
    .filter((ct) => ct.MaHD === MaHD)
    .map((ct) => {
      const sach = db.Sach.find((s) => s.MaSach === ct.MaSach);
      return {
        MaHD: hd.MaHD,
        NgayLap: hd.NgayLap,
        MaNV: hd.MaNV,
        TenNV: tenNhanVien(db, hd.MaNV),
        MaKH: hd.MaKH,
        TenKH: kh ? kh.HoTen : null,
        SDT: kh ? kh.SDT : null,
        MaSach: ct.MaSach,
        TenSach: sach ? sach.TenSach : null,
        SoLuong: ct.SoLuong,
        DonGia: ct.DonGia,
        ThanhTien: ct.SoLuong * ct.DonGia,
        TongTien: hd.TongTien,
      };
    });
}

// fn_TinhTongTienHoaDon
/** Tổng SoLuong × DonGia của hóa đơn; null nếu không có hóa đơn. */
async function tinhTongTienHoaDon(ctx, MaHD) {
  const db = layDb();
  if (!db.HoaDon.some((x) => x.MaHD === MaHD)) return null;
  return db.ChiTietHoaDon
    .filter((ct) => ct.MaHD === MaHD)
    .reduce((t, ct) => t + ct.SoLuong * ct.DonGia, 0);
}

// sp_HuyHoaDon
/** Chỉ hóa đơn lập hôm nay. Hoàn tồn, trừ điểm đã cộng, xóa chi tiết và hóa đơn. */
async function huyHoaDon(ctx, MaHD) {
  return giaoDich(async (db) => {
    const hd = db.HoaDon.find((x) => x.MaHD === MaHD);
    if (!hd) throw new LoiKhongTimThay('Không tìm thấy hóa đơn');
    if (ngayVN(hd.NgayLap) !== homNayVN()) {
      throw new LoiNghiepVu('Chỉ được hủy hóa đơn lập trong ngày hôm nay');
    }
    const chiTiet = db.ChiTietHoaDon.filter((ct) => ct.MaHD === MaHD);
    for (const ct of chiTiet) {
      const sach = db.Sach.find((s) => s.MaSach === ct.MaSach);
      if (sach) sach.SoLuongTon += ct.SoLuong;
    }
    if (hd.MaKH !== null) {
      const kh = db.KhachHang.find((k) => k.MaKH === hd.MaKH);
      const diem = diemQuyDoi(hd.TongTien);
      if (kh) {
        if (kh.DiemTichLuy < diem) {
          throw new LoiNghiepVu(
            `Khách ${kh.HoTen} chỉ còn ${kh.DiemTichLuy} điểm, không đủ để trừ ${diem} điểm của hóa đơn này. Hóa đơn chưa bị hủy.`,
          );
        }
        kh.DiemTichLuy -= diem;
      }
    }
    db.ChiTietHoaDon = db.ChiTietHoaDon.filter((ct) => ct.MaHD !== MaHD);
    db.HoaDon = db.HoaDon.filter((x) => x.MaHD !== MaHD);
    return banSao({ MaHD });
  });
}

module.exports = { traCuuHoaDon, layChiTietHoaDon, tinhTongTienHoaDon, huyHoaDon };
