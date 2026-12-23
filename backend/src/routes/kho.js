// Mảng kho: /api/sach và /api/kho
const router = require('express').Router();
const xacThuc = require('../middleware/xacThuc');
const { choPhep, VAI_TRO, TAT_CA } = require('../middleware/choPhep');
const service = require('../services/kho');
const kt = require('./_kiemTra');

const { QL, KHO } = VAI_TRO;

router.get('/sach', xacThuc, choPhep(...TAT_CA), async (req, res) => {
  const dieuKien = {
    ten: kt.chuoiTuyChon(req.query.ten),
    tacgia: kt.chuoiTuyChon(req.query.tacgia),
    matl: kt.soNguyenQuery(req.query.matl, 'Mã thể loại'),
  };
  res.json({ data: await service.timKiemSach(req.ctx, dieuKien) });
});

router.get('/sach/con-hang', xacThuc, choPhep(...TAT_CA), async (req, res) => {
  res.json({ data: await service.laySachConHang(req.ctx) });
});

router.get('/sach/sap-het', xacThuc, choPhep(QL, KHO), async (req, res) => {
  res.json({ data: await service.laySachSapHet(req.ctx) });
});

router.post('/sach', xacThuc, choPhep(QL), async (req, res) => {
  const b = kt.than(req);
  const duLieu = {
    TenSach: kt.chuoiBatBuoc(b.TenSach, 'tên sách'),
    TacGia: kt.chuoiBatBuoc(b.TacGia, 'tác giả'),
    MaTL: kt.soNguyen(b.MaTL, 'Mã thể loại'),
    GiaNhap: kt.soNguyen(b.GiaNhap, 'Giá nhập'),
    GiaBan: kt.soNguyen(b.GiaBan, 'Giá bán'),
  };
  res.status(201).json({ data: await service.themSach(req.ctx, duLieu) });
});

router.put('/sach/:id', xacThuc, choPhep(QL), async (req, res) => {
  const MaSach = kt.maTrenDuongDan(req.params.id);
  const b = kt.than(req);
  const duLieu = {
    TenSach: kt.chuoiBatBuoc(b.TenSach, 'tên sách'),
    TacGia: kt.chuoiBatBuoc(b.TacGia, 'tác giả'),
    MaTL: kt.soNguyen(b.MaTL, 'Mã thể loại'),
    GiaBan: kt.soNguyen(b.GiaBan, 'Giá bán'),
  };
  res.json({ data: await service.suaSach(req.ctx, MaSach, duLieu) });
});

router.get('/kho/gia-tri', xacThuc, choPhep(QL, KHO), async (req, res) => {
  const MaTL = kt.soNguyenQuery(req.query.matl, 'Mã thể loại');
  res.json({ data: await service.tinhGiaTriTonKho(req.ctx, MaTL) });
});

router.post('/kho/nhap', xacThuc, choPhep(QL, KHO), async (req, res) => {
  const ChiTiet = kt.mangChiTiet(kt.than(req).ChiTiet).map((d, i) => ({
    MaSach: kt.soNguyen(d.MaSach, `Dòng ${i + 1}: mã sách`),
    SoLuong: kt.soNguyen(d.SoLuong, `Dòng ${i + 1}: số lượng`),
    GiaNhap: kt.soNguyen(d.GiaNhap, `Dòng ${i + 1}: giá nhập`),
  }));
  res.status(201).json({ data: await service.nhapKho(req.ctx, ChiTiet) });
});

module.exports = router;
