// Tiện ích dùng chung cho test: mở server ở cổng ngẫu nhiên, đăng nhập, gọi API.
process.env.NODE_ENV = 'test';
process.env.DATA_SOURCE = 'mock';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'bi-mat-cho-test';

const { taoApp } = require('../src/app');
const { datLaiDuLieu } = require('../src/repositories/mock/_db');
const { homNayVN, congNgay } = require('../src/utils/thoiGian');

async function moServer() {
  const server = taoApp().listen(0);
  await new Promise((r) => server.once('listening', r));
  const goc = `http://127.0.0.1:${server.address().port}/api`;

  async function goi(phuongThuc, duongDan, { token, body } = {}) {
    const headers = {};
    if (token) headers.Authorization = `Bearer ${token}`;
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    const res = await fetch(goc + duongDan, {
      method: phuongThuc,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const text = await res.text();
    return { status: res.status, body: text ? JSON.parse(text) : null, text };
  }

  async function dangNhap(TenDangNhap, MatKhau = '123456') {
    const r = await goi('POST', '/auth/login', { body: { TenDangNhap, MatKhau } });
    if (r.status !== 200) throw new Error(`Đăng nhập ${TenDangNhap} thất bại: ${r.text}`);
    return r.body.data.token;
  }

  const token = {
    QuanLy: await dangNhap('quanly'),
    BanHang: await dangNhap('banhang'),
    Kho: await dangNhap('kho'),
  };

  return { server, goi, dangNhap, token, dong: () => new Promise((r) => server.close(r)) };
}

module.exports = { moServer, datLaiDuLieu, homNayVN, congNgay };
