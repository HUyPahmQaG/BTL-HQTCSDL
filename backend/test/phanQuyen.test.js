// Từng vai trò gọi từng API: được phép hoặc 403; không có token thì 401.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const { moServer } = require('./_tienIch');

const QL = 'QuanLy';
const BH = 'BanHang';
const KHO = 'Kho';
const TAT_CA = [QL, BH, KHO];

// [phương thức, đường dẫn, vai trò được phép]
// Thân request để trống hoặc mã không tồn tại để lời gọi được phép không làm đổi dữ liệu.
const BANG_QUYEN = [
  ['GET', '/sach?ten=&tacgia=&matl=', TAT_CA],
  ['GET', '/sach/con-hang', TAT_CA],
  ['GET', '/sach/sap-het', [QL, KHO]],
  ['POST', '/sach', [QL]],
  ['PUT', '/sach/99999', [QL]],
  ['GET', '/kho/gia-tri', [QL, KHO]],
  ['GET', '/kho/gia-tri?matl=1', [QL, KHO]],
  ['POST', '/kho/nhap', [QL, KHO]],
  ['GET', '/khachhang?sdt=&ten=', [QL, BH]],
  ['POST', '/khachhang', [QL, BH]],
  ['PUT', '/khachhang/99999', [QL, BH]],
  ['GET', '/khachhang/than-thiet', [QL, BH]],
  ['GET', '/khachhang/1/lich-su', [QL, BH]],
  ['POST', '/khachhang/gop', [QL]],
  ['POST', '/hoadon', [QL, BH]],
  ['GET', '/hoadon?tungay=&denngay=&sdt=', [QL, BH]],
  ['GET', '/hoadon/diem?tongtien=125000', [QL, BH]],
  ['GET', '/hoadon/1', [QL, BH]],
  ['GET', '/hoadon/1/tong-tien', [QL, BH]],
  ['DELETE', '/hoadon/99999', [QL]],
  ['GET', '/baocao/doanh-thu', [QL]],
  ['GET', '/baocao/khoang?tungay=2026-01-01&denngay=2026-12-31', [QL]],
  ['GET', '/baocao/ban-chay?thang=1&nam=2026', [QL]],
  ['GET', '/theloai', TAT_CA],
  ['POST', '/theloai', [QL]],
  ['PUT', '/theloai/99999', [QL]],
  ['POST', '/theloai/chuyen', [QL]],
  ['DELETE', '/theloai/99999', [QL]],
  ['GET', '/nhanvien', [QL]],
  ['GET', '/nhanvien/luong', [QL]],
  ['POST', '/nhanvien', [QL]],
  ['PUT', '/nhanvien/99999', [QL]],
  ['PUT', '/nhanvien/tang-luong', [QL]],
  ['DELETE', '/nhanvien/99999', [QL]],
];

let ctx;
before(async () => { ctx = await moServer(); });
after(async () => { await ctx.dong(); });

for (const [phuongThuc, duongDan, duocPhep] of BANG_QUYEN) {
  test(`${phuongThuc} ${duongDan}: đúng vai trò thì vào được, sai thì 403, không token thì 401`, async () => {
    const coThan = phuongThuc === 'POST' || phuongThuc === 'PUT';
    const khongToken = await ctx.goi(phuongThuc, duongDan, { body: coThan ? {} : undefined });
    assert.equal(khongToken.status, 401, 'không token phải 401');
    assert.ok(khongToken.body.error);

    for (const vaiTro of TAT_CA) {
      const r = await ctx.goi(phuongThuc, duongDan, { token: ctx.token[vaiTro], body: coThan ? {} : undefined });
      if (duocPhep.includes(vaiTro)) {
        assert.ok(![401, 403].includes(r.status), `${vaiTro} phải được phép, nhận ${r.status} ${r.text}`);
        assert.ok(r.status < 500, `${vaiTro} không được lỗi máy chủ: ${r.text}`);
      } else {
        assert.equal(r.status, 403, `${vaiTro} phải bị chặn 403, nhận ${r.status} ${r.text}`);
        assert.ok(r.body.error);
      }
    }
  });
}

test('Token sai chữ ký hoặc hết hạn trả 401', async () => {
  const saiKy = jwt.sign({ MaNV: 1, VaiTro: QL }, 'khong-phai-bi-mat', { expiresIn: '1h' });
  assert.equal((await ctx.goi('GET', '/theloai', { token: saiKy })).status, 401);
  const hetHan = jwt.sign({ MaNV: 1, VaiTro: QL }, process.env.JWT_SECRET, { expiresIn: -10 });
  const r = await ctx.goi('GET', '/theloai', { token: hetHan });
  assert.equal(r.status, 401);
  assert.match(r.body.error, /hết hạn/);
});

test('Đăng nhập sai trả 401 với đúng câu thông báo', async () => {
  const r = await ctx.goi('POST', '/auth/login', { body: { TenDangNhap: 'quanly', MatKhau: 'sai' } });
  assert.equal(r.status, 401);
  assert.equal(r.body.error, 'Sai tên đăng nhập hoặc mật khẩu');
  const r2 = await ctx.goi('POST', '/auth/login', { body: { TenDangNhap: 'khongco', MatKhau: '123456' } });
  assert.equal(r2.status, 401);
  assert.equal(r2.body.error, 'Sai tên đăng nhập hoặc mật khẩu');
});

test('Đăng nhập đúng trả token và nhân viên (MaNV, HoTen, ChucVu), JWT chứa MaNV và VaiTro, hết hạn sau 8 giờ', async () => {
  const r = await ctx.goi('POST', '/auth/login', { body: { TenDangNhap: 'kho', MatKhau: '123456' } });
  assert.equal(r.status, 200);
  assert.deepEqual(Object.keys(r.body.data.nhanVien).sort(), ['ChucVu', 'HoTen', 'MaNV']);
  assert.equal(r.body.data.nhanVien.ChucVu, KHO);
  const giaiMa = jwt.decode(r.body.data.token);
  assert.equal(giaiMa.VaiTro, KHO);
  assert.equal(giaiMa.MaNV, r.body.data.nhanVien.MaNV);
  assert.equal(giaiMa.exp - giaiMa.iat, 8 * 3600);
});

test('BanHang gọi GET /api/sach và /api/sach/con-hang không thấy GiaNhap; QuanLy và Kho thấy', async () => {
  for (const duongDan of ['/sach', '/sach/con-hang']) {
    const r = await ctx.goi('GET', duongDan, { token: ctx.token[BH] });
    assert.equal(r.status, 200);
    assert.ok(r.body.data.length > 0);
    assert.ok(!r.text.includes('GiaNhap'), `${duongDan} không được có GiaNhap cho BanHang`);
  }
  for (const vaiTro of [QL, KHO]) {
    const r = await ctx.goi('GET', '/sach', { token: ctx.token[vaiTro] });
    assert.ok(r.body.data.every((s) => typeof s.GiaNhap === 'number'));
  }
  const conHang = await ctx.goi('GET', '/sach/con-hang', { token: ctx.token[QL] });
  assert.ok(!conHang.text.includes('GiaNhap'), 'vw_SachConHang không có GiaNhap');
});

test('Không API nào trả MatKhau; Luong chỉ có ở GET /api/nhanvien/luong', async () => {
  const cacGet = BANG_QUYEN.filter(([m]) => m === 'GET').map(([, p]) => p);
  for (const duongDan of cacGet) {
    for (const vaiTro of TAT_CA) {
      const r = await ctx.goi('GET', duongDan, { token: ctx.token[vaiTro] });
      assert.ok(!r.text.includes('MatKhau'), `${duongDan} (${vaiTro}) lộ MatKhau`);
      if (duongDan !== '/nhanvien/luong') {
        assert.ok(!/"Luong"/.test(r.text), `${duongDan} (${vaiTro}) lộ Luong`);
      }
    }
  }
  const luong = await ctx.goi('GET', '/nhanvien/luong', { token: ctx.token[QL] });
  assert.deepEqual(Object.keys(luong.body.data[0]).sort(), ['Luong', 'MaNV']);

  const dn = await ctx.goi('POST', '/auth/login', { body: { TenDangNhap: 'quanly', MatKhau: '123456' } });
  assert.ok(!dn.text.includes('MatKhau'));

  const them = await ctx.goi('POST', '/nhanvien', {
    token: ctx.token[QL],
    body: { HoTen: 'Nhân viên thử', ChucVu: KHO, Luong: 7000000, TenDangNhap: 'nvthu', MatKhau: 'abcdef' },
  });
  assert.equal(them.status, 201);
  assert.ok(!them.text.includes('MatKhau') && !them.text.includes('"Luong"'));

  const sua = await ctx.goi('PUT', `/nhanvien/${them.body.data.MaNV}`, {
    token: ctx.token[QL],
    body: { HoTen: 'Nhân viên thử 2', ChucVu: KHO, Luong: 7500000 },
  });
  assert.equal(sua.status, 200);
  assert.ok(!sua.text.includes('MatKhau') && !sua.text.includes('"Luong"'));

  // Tài khoản mới đăng nhập được bằng mật khẩu đã cấp
  await ctx.dangNhap('nvthu', 'abcdef');
});
