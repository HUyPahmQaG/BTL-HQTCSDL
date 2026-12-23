// Mảng baoCao (gồm thể loại)
const repo = require('../repositories');

module.exports = {
  layDoanhThuTheoThang: (ctx) => repo.baoCao.layDoanhThuTheoThang(ctx),
  baoCaoDoanhThuKhoang: (ctx, tungay, denngay) => repo.baoCao.baoCaoDoanhThuKhoang(ctx, tungay, denngay),
  laySachBanChay: (ctx, thang, nam) => repo.baoCao.laySachBanChay(ctx, thang, nam),
  layDanhSachTheLoai: (ctx) => repo.baoCao.layDanhSachTheLoai(ctx),
  themTheLoai: (ctx, TenTL) => repo.baoCao.themTheLoai(ctx, TenTL),
  suaTheLoai: (ctx, MaTL, TenTL) => repo.baoCao.suaTheLoai(ctx, MaTL, TenTL),
  chuyenTheLoai: (ctx, MaTLCu, MaTLMoi) => repo.baoCao.chuyenTheLoai(ctx, MaTLCu, MaTLMoi),
  xoaTheLoai: (ctx, MaTL) => repo.baoCao.xoaTheLoai(ctx, MaTL),
};
