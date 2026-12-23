// Mảng khachHang
const repo = require('../repositories');
const { LoiKhongTimThay } = require('../loi');

const layDanhSachKhachHang = (ctx, dieuKien) => repo.khachHang.layDanhSachKhachHang(ctx, dieuKien);
const themKhachHang = (ctx, duLieu) => repo.khachHang.themKhachHang(ctx, duLieu);
const capNhatKhachHang = (ctx, MaKH, duLieu) => repo.khachHang.capNhatKhachHang(ctx, MaKH, duLieu);
const layKhachThanThiet = (ctx) => repo.khachHang.layKhachThanThiet(ctx);

async function layLichSuMuaHang(ctx, MaKH) {
  const ds = await repo.khachHang.layLichSuMuaHang(ctx, MaKH);
  if (ds === null) throw new LoiKhongTimThay('Không tìm thấy khách hàng');
  return ds;
}

const gopKhachHang = (ctx, MaKHGiu, MaKHBo) => repo.khachHang.gopKhachHang(ctx, MaKHGiu, MaKHBo);

module.exports = {
  layDanhSachKhachHang, themKhachHang, capNhatKhachHang, layKhachThanThiet, layLichSuMuaHang, gopKhachHang,
};
