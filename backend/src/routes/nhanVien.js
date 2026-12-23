// Mảng nhanVien: /api/auth/login và /api/nhanvien
const router = require('express').Router();
const xacThuc = require('../middleware/xacThuc');
const { choPhep, VAI_TRO } = require('../middleware/choPhep');
const service = require('../services/nhanVien');
const kt = require('./_kiemTra');
const { LoiThamSo } = require('../loi');

const { QL } = VAI_TRO;

router.post('/auth/login', async (req, res) => {
  const b = kt.than(req);
  const TenDangNhap = kt.chuoiBatBuoc(b.TenDangNhap, 'tên đăng nhập');
  if (typeof b.MatKhau !== 'string' || b.MatKhau === '') throw new LoiThamSo('Vui lòng nhập mật khẩu');
  res.json({ data: await service.dangNhap(TenDangNhap, b.MatKhau) });
});

// Đường dẫn cố định khai báo trước /:id
router.get('/nhanvien', xacThuc, choPhep(QL), async (req, res) => {
  res.json({ data: await service.layDanhSachNhanVien(req.ctx) });
});

router.get('/nhanvien/luong', xacThuc, choPhep(QL), async (req, res) => {
  res.json({ data: await service.layBangLuong(req.ctx) });
});

router.put('/nhanvien/tang-luong', xacThuc, choPhep(QL), async (req, res) => {
  const b = kt.than(req);
  const ChucVu = kt.chuoiBatBuoc(b.ChucVu, 'chức vụ');
  const PhanTram = kt.so(b.PhanTram, 'Phần trăm');
  res.json({ data: await service.tangLuongTheoChucVu(req.ctx, ChucVu, PhanTram) });
});

router.post('/nhanvien', xacThuc, choPhep(QL), async (req, res) => {
  const b = kt.than(req);
  const duLieu = {
    HoTen: kt.chuoiBatBuoc(b.HoTen, 'họ tên'),
    ChucVu: kt.chuoiBatBuoc(b.ChucVu, 'chức vụ'),
    Luong: kt.soNguyen(b.Luong, 'Lương'),
    TenDangNhap: kt.chuoiBatBuoc(b.TenDangNhap, 'tên đăng nhập'),
    MatKhau: kt.chuoiBatBuoc(b.MatKhau, 'mật khẩu'),
  };
  res.status(201).json({ data: await service.themNhanVien(req.ctx, duLieu) });
});

router.put('/nhanvien/:id', xacThuc, choPhep(QL), async (req, res) => {
  const MaNV = kt.maTrenDuongDan(req.params.id);
  const b = kt.than(req);
  const duLieu = {
    HoTen: kt.chuoiBatBuoc(b.HoTen, 'họ tên'),
    ChucVu: kt.chuoiBatBuoc(b.ChucVu, 'chức vụ'),
    Luong: kt.soNguyen(b.Luong, 'Lương'),
  };
  res.json({ data: await service.suaNhanVien(req.ctx, MaNV, duLieu) });
});

router.delete('/nhanvien/:id', xacThuc, choPhep(QL), async (req, res) => {
  const MaNV = kt.maTrenDuongDan(req.params.id);
  res.json({ data: await service.xoaNhanVien(req.ctx, MaNV) });
});

module.exports = router;
