// Mảng khachHang: /api/khachhang
const router = require('express').Router();
const xacThuc = require('../middleware/xacThuc');
const { choPhep, VAI_TRO } = require('../middleware/choPhep');
const service = require('../services/khachHang');
const kt = require('./_kiemTra');

const { QL, BH } = VAI_TRO;

function docKhach(req) {
  const b = kt.than(req);
  return {
    HoTen: kt.chuoiBatBuoc(b.HoTen, 'họ tên khách'),
    SDT: kt.chuoiBatBuoc(b.SDT, 'số điện thoại'),
  };
}

router.get('/khachhang', xacThuc, choPhep(QL, BH), async (req, res) => {
  const dieuKien = { sdt: kt.chuoiTuyChon(req.query.sdt), ten: kt.chuoiTuyChon(req.query.ten) };
  res.json({ data: await service.layDanhSachKhachHang(req.ctx, dieuKien) });
});

// Đường dẫn cố định khai báo trước /:id
router.get('/khachhang/than-thiet', xacThuc, choPhep(QL, BH), async (req, res) => {
  res.json({ data: await service.layKhachThanThiet(req.ctx) });
});

router.post('/khachhang/gop', xacThuc, choPhep(QL), async (req, res) => {
  const b = kt.than(req);
  const MaKHGiu = kt.soNguyen(b.MaKHGiu, 'Mã khách giữ lại');
  const MaKHBo = kt.soNguyen(b.MaKHBo, 'Mã khách bị gộp');
  res.json({ data: await service.gopKhachHang(req.ctx, MaKHGiu, MaKHBo) });
});

router.post('/khachhang', xacThuc, choPhep(QL, BH), async (req, res) => {
  res.status(201).json({ data: await service.themKhachHang(req.ctx, docKhach(req)) });
});

router.get('/khachhang/:id/lich-su', xacThuc, choPhep(QL, BH), async (req, res) => {
  const MaKH = kt.maTrenDuongDan(req.params.id);
  res.json({ data: await service.layLichSuMuaHang(req.ctx, MaKH) });
});

router.put('/khachhang/:id', xacThuc, choPhep(QL, BH), async (req, res) => {
  const MaKH = kt.maTrenDuongDan(req.params.id);
  res.json({ data: await service.capNhatKhachHang(req.ctx, MaKH, docKhach(req)) });
});

module.exports = router;
