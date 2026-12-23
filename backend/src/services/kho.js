// Mảng kho: tra cứu sách, tồn kho, nhập kho.
const repo = require('../repositories');
const { VAI_TRO } = require('../middleware/choPhep');

/** Nhân viên bán hàng không được thấy giá nhập. */
function anGiaNhap(ctx, dsSach) {
  if (ctx.VaiTro !== VAI_TRO.BH) return dsSach;
  return dsSach.map(({ GiaNhap, ...s }) => s);
}

async function timKiemSach(ctx, dieuKien) {
  return anGiaNhap(ctx, await repo.kho.timKiemSach(ctx, dieuKien));
}

async function laySachConHang(ctx) {
  return anGiaNhap(ctx, await repo.kho.laySachConHang(ctx));
}

const laySachSapHet = (ctx) => repo.kho.laySachSapHet(ctx);
const themSach = (ctx, duLieu) => repo.kho.themSach(ctx, duLieu);
const suaSach = (ctx, MaSach, duLieu) => repo.kho.suaSach(ctx, MaSach, duLieu);

async function tinhGiaTriTonKho(ctx, MaTL) {
  return { MaTL, GiaTri: await repo.kho.tinhGiaTriTonKho(ctx, MaTL) };
}

const nhapKho = (ctx, ChiTiet) => repo.kho.nhapKho(ctx, ChiTiet);

module.exports = { timKiemSach, laySachConHang, laySachSapHet, themSach, suaSach, tinhGiaTriTonKho, nhapKho };
