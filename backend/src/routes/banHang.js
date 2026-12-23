// Mảng banHang: POST /api/hoadon (lập hóa đơn) và /api/hoadon/diem
// File này được gắn TRƯỚC routes/hoaDon.js để /hoadon/diem không bị /hoadon/:id bắt mất.
const router = require('express').Router();
const xacThuc = require('../middleware/xacThuc');
const { choPhep, VAI_TRO } = require('../middleware/choPhep');
const service = require('../services/banHang');
const kt = require('./_kiemTra');

const { QL, BH } = VAI_TRO;

router.get('/hoadon/diem', xacThuc, choPhep(QL, BH), async (req, res) => {
  const TongTien = kt.soNguyenQuery(req.query.tongtien, 'tongtien', true);
  res.json({ data: await service.tinhDiemQuyDoi(req.ctx, TongTien) });
});

router.post('/hoadon', xacThuc, choPhep(QL, BH), async (req, res) => {
  const b = kt.than(req);
  const MaKH = b.MaKH === undefined || b.MaKH === null ? null : kt.soNguyen(b.MaKH, 'Mã khách hàng');
  // Chỉ nhận MaSach và SoLuong, bỏ qua mọi giá client gửi lên.
  const ChiTiet = kt.mangChiTiet(b.ChiTiet).map((d, i) => ({
    MaSach: kt.soNguyen(d.MaSach, `Dòng ${i + 1}: mã sách`),
    SoLuong: kt.soNguyen(d.SoLuong, `Dòng ${i + 1}: số lượng`),
  }));
  res.status(201).json({ data: await service.lapHoaDon(req.ctx, { MaKH, ChiTiet }) });
});

module.exports = router;
