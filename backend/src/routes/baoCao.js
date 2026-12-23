// Mảng baoCao: /api/baocao và /api/theloai
const router = require('express').Router();
const xacThuc = require('../middleware/xacThuc');
const { choPhep, VAI_TRO, TAT_CA } = require('../middleware/choPhep');
const service = require('../services/baoCao');
const kt = require('./_kiemTra');

const { QL } = VAI_TRO;

router.get('/baocao/doanh-thu', xacThuc, choPhep(QL), async (req, res) => {
  res.json({ data: await service.layDoanhThuTheoThang(req.ctx) });
});

router.get('/baocao/khoang', xacThuc, choPhep(QL), async (req, res) => {
  const tungay = kt.ngayQuery(req.query.tungay, 'Từ ngày', true);
  const denngay = kt.ngayQuery(req.query.denngay, 'Đến ngày', true);
  res.json({ data: await service.baoCaoDoanhThuKhoang(req.ctx, tungay, denngay) });
});

router.get('/baocao/ban-chay', xacThuc, choPhep(QL), async (req, res) => {
  const thang = kt.soNguyenQuery(req.query.thang, 'thang', true);
  const nam = kt.soNguyenQuery(req.query.nam, 'nam', true);
  res.json({ data: await service.laySachBanChay(req.ctx, thang, nam) });
});

router.get('/theloai', xacThuc, choPhep(...TAT_CA), async (req, res) => {
  res.json({ data: await service.layDanhSachTheLoai(req.ctx) });
});

// Đường dẫn cố định khai báo trước /:id
router.post('/theloai/chuyen', xacThuc, choPhep(QL), async (req, res) => {
  const b = kt.than(req);
  const MaTLCu = kt.soNguyen(b.MaTLCu, 'Mã thể loại cũ');
  const MaTLMoi = kt.soNguyen(b.MaTLMoi, 'Mã thể loại mới');
  res.json({ data: await service.chuyenTheLoai(req.ctx, MaTLCu, MaTLMoi) });
});

router.post('/theloai', xacThuc, choPhep(QL), async (req, res) => {
  const TenTL = kt.chuoiBatBuoc(kt.than(req).TenTL, 'tên thể loại');
  res.status(201).json({ data: await service.themTheLoai(req.ctx, TenTL) });
});

router.put('/theloai/:id', xacThuc, choPhep(QL), async (req, res) => {
  const MaTL = kt.maTrenDuongDan(req.params.id);
  const TenTL = kt.chuoiBatBuoc(kt.than(req).TenTL, 'tên thể loại');
  res.json({ data: await service.suaTheLoai(req.ctx, MaTL, TenTL) });
});

router.delete('/theloai/:id', xacThuc, choPhep(QL), async (req, res) => {
  res.json({ data: await service.xoaTheLoai(req.ctx, kt.maTrenDuongDan(req.params.id)) });
});

module.exports = router;
