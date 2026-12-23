// Mảng banHang
const repo = require('../repositories');

const lapHoaDon = (ctx, duLieu) => repo.banHang.lapHoaDon(ctx, duLieu);

async function tinhDiemQuyDoi(ctx, TongTien) {
  return { TongTien, Diem: await repo.banHang.tinhDiemQuyDoi(ctx, TongTien) };
}

module.exports = { lapHoaDon, tinhDiemQuyDoi };
