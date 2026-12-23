// Mảng nhanVien: đăng nhập và quản lý nhân viên.
const jwt = require('jsonwebtoken');
const repo = require('../repositories');
const { JWT_SECRET, JWT_HET_HAN } = require('../config');
const { LoiXacThuc } = require('../loi');

async function dangNhap(TenDangNhap, MatKhau) {
  const nhanVien = await repo.nhanVien.dangNhap(TenDangNhap, MatKhau);
  if (!nhanVien) throw new LoiXacThuc('Sai tên đăng nhập hoặc mật khẩu');
  const token = jwt.sign({ MaNV: nhanVien.MaNV, VaiTro: nhanVien.ChucVu }, JWT_SECRET, { expiresIn: JWT_HET_HAN });
  return { token, nhanVien };
}

const layDanhSachNhanVien = (ctx) => repo.nhanVien.layDanhSachNhanVien(ctx);
const layBangLuong = (ctx) => repo.nhanVien.layBangLuong(ctx);
const themNhanVien = (ctx, duLieu) => repo.nhanVien.themNhanVien(ctx, duLieu);
const suaNhanVien = (ctx, MaNV, duLieu) => repo.nhanVien.suaNhanVien(ctx, MaNV, duLieu);
const tangLuongTheoChucVu = (ctx, ChucVu, PhanTram) => repo.nhanVien.tangLuongTheoChucVu(ctx, ChucVu, PhanTram);
const xoaNhanVien = (ctx, MaNV) => repo.nhanVien.xoaNhanVien(ctx, MaNV);

module.exports = {
  dangNhap, layDanhSachNhanVien, layBangLuong, themNhanVien, suaNhanVien, tangLuongTheoChucVu, xoaNhanVien,
};
