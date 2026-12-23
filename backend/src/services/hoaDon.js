// Mảng hoaDon
const repo = require('../repositories');
const { LoiKhongTimThay } = require('../loi');

const traCuuHoaDon = (ctx, dieuKien) => repo.hoaDon.traCuuHoaDon(ctx, dieuKien);

async function layChiTietHoaDon(ctx, MaHD) {
  const dong = await repo.hoaDon.layChiTietHoaDon(ctx, MaHD);
  if (!dong || dong.length === 0) throw new LoiKhongTimThay('Không tìm thấy hóa đơn');
  return dong;
}

async function tinhTongTienHoaDon(ctx, MaHD) {
  const TongTien = await repo.hoaDon.tinhTongTienHoaDon(ctx, MaHD);
  if (TongTien === null) throw new LoiKhongTimThay('Không tìm thấy hóa đơn');
  return { MaHD, TongTien };
}

const huyHoaDon = (ctx, MaHD) => repo.hoaDon.huyHoaDon(ctx, MaHD);

module.exports = { traCuuHoaDon, layChiTietHoaDon, tinhTongTienHoaDon, huyHoaDon };
