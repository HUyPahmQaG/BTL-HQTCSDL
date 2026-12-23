// Mảng hoaDon: tra cứu, chi tiết, tổng tiền, hủy hóa đơn
const router = require('express').Router();
const xacThuc = require('../middleware/xacThuc');
const { choPhep, VAI_TRO } = require('../middleware/choPhep');
const service = require('../services/hoaDon');
const kt = require('./_kiemTra');

const { QL, BH } = VAI_TRO;

router.get('/hoadon', xacThuc, choPhep(QL, BH), async (req, res) => {
  const dieuKien = {
    tungay: kt.ngayQuery(req.query.tungay, 'Từ ngày'),
    denngay: kt.ngayQuery(req.query.denngay, 'Đến ngày'),
    sdt: kt.chuoiTuyChon(req.query.sdt),
  };
  res.json({ data: await service.traCuuHoaDon(req.ctx, dieuKien) });
});

router.get('/hoadon/:id/tong-tien', xacThuc, choPhep(QL, BH), async (req, res) => {
  res.json({ data: await service.tinhTongTienHoaDon(req.ctx, kt.maTrenDuongDan(req.params.id)) });
});

router.get('/hoadon/:id', xacThuc, choPhep(QL, BH), async (req, res) => {
  res.json({ data: await service.layChiTietHoaDon(req.ctx, kt.maTrenDuongDan(req.params.id)) });
});

router.delete('/hoadon/:id', xacThuc, choPhep(QL), async (req, res) => {
  res.json({ data: await service.huyHoaDon(req.ctx, kt.maTrenDuongDan(req.params.id)) });
});

module.exports = router;
