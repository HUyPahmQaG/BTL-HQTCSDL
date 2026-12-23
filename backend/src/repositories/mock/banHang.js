// Mảng banHang: lập hóa đơn, quy đổi điểm.

const { giaoDich, maKeTiep, banSao, diemQuyDoi } = require('./_db');
const { LoiNghiepVu } = require('../../loi');

// sp_LapHoaDon
/**
 * Lập hóa đơn: giá lấy từ Sach.GiaBan, MaNV lấy từ ctx (JWT).
 * Trừ tồn, tính TongTien, cộng điểm nếu có khách. Một sách thiếu hàng thì hủy toàn bộ.
 * Trả { MaHD, TongTien, DiemCong }.
 */
async function lapHoaDon(ctx, { MaKH = null, ChiTiet }) {
  return giaoDich(async (db) => {
    if (!Array.isArray(ChiTiet) || ChiTiet.length === 0) {
      throw new LoiNghiepVu('Hóa đơn cần ít nhất một sách');
    }
    let khach = null;
    if (MaKH !== null) {
      khach = db.KhachHang.find((k) => k.MaKH === MaKH);
      if (!khach) throw new LoiNghiepVu('Khách hàng không tồn tại');
    }

    const MaHD = maKeTiep(db, 'HoaDon');
    const hoaDon = { MaHD, NgayLap: new Date().toISOString(), MaNV: ctx.MaNV, MaKH, TongTien: 0 };
    db.HoaDon.push(hoaDon);

    const daGap = new Set();
    for (const [i, dong] of ChiTiet.entries()) {
      const sach = db.Sach.find((s) => s.MaSach === dong.MaSach);
      if (!sach) throw new LoiNghiepVu(`Dòng ${i + 1}: sách không tồn tại`);
      if (daGap.has(sach.MaSach)) throw new LoiNghiepVu(`Sách "${sach.TenSach}" bị lặp trong hóa đơn`);
      daGap.add(sach.MaSach);
      if (!Number.isInteger(dong.SoLuong) || dong.SoLuong <= 0) {
        throw new LoiNghiepVu(`Số lượng của "${sach.TenSach}" phải là số nguyên dương`);
      }
      if (sach.SoLuongTon < dong.SoLuong) {
        throw new LoiNghiepVu(
          `Sách "${sach.TenSach}" không đủ hàng (còn ${sach.SoLuongTon}, cần ${dong.SoLuong}). Hóa đơn chưa được lập.`,
        );
      }
      sach.SoLuongTon -= dong.SoLuong;
      db.ChiTietHoaDon.push({ MaHD, MaSach: sach.MaSach, SoLuong: dong.SoLuong, DonGia: sach.GiaBan });
      hoaDon.TongTien += dong.SoLuong * sach.GiaBan;
    }

    const DiemCong = khach ? diemQuyDoi(hoaDon.TongTien) : 0;
    if (khach) khach.DiemTichLuy += DiemCong;
    return banSao({ MaHD, TongTien: hoaDon.TongTien, DiemCong });
  });
}

// fn_DiemQuyDoi
async function tinhDiemQuyDoi(ctx, TongTien) {
  if (TongTien < 0) throw new LoiNghiepVu('Tổng tiền không được âm');
  return diemQuyDoi(TongTien);
}

module.exports = { lapHoaDon, tinhDiemQuyDoi };
