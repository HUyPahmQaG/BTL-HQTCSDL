// Quy tắc nghiệp vụ và tính nguyên tử của thao tác ghi nhiều bước.
const { test, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { moServer, datLaiDuLieu, homNayVN, congNgay } = require('./_tienIch');

let ctx;
before(async () => { ctx = await moServer(); });
after(async () => { await ctx.dong(); });
beforeEach(() => datLaiDuLieu());

const ql = () => ctx.token.QuanLy;
const bh = () => ctx.token.BanHang;
const kho = () => ctx.token.Kho;

async function laySach(MaSach) {
  const r = await ctx.goi('GET', '/sach', { token: ql() });
  return r.body.data.find((s) => s.MaSach === MaSach);
}

async function layKhach(MaKH) {
  const r = await ctx.goi('GET', '/khachhang', { token: ql() });
  return r.body.data.find((k) => k.MaKH === MaKH);
}

async function soHoaDon() {
  return (await ctx.goi('GET', '/hoadon', { token: ql() })).body.data.length;
}

test('Bán 2 sách trong đó 1 sách thiếu hàng: 400, tồn của cả hai sách và điểm khách không đổi', async () => {
  const conHang = await laySach(1);
  const hetHang = await laySach(11);
  assert.equal(hetHang.SoLuongTon, 0, 'dữ liệu mẫu: sách 11 hết hàng');
  const khachTruoc = await layKhach(2);
  const soHDTruoc = await soHoaDon();

  const r = await ctx.goi('POST', '/hoadon', {
    token: bh(),
    body: { MaKH: 2, ChiTiet: [{ MaSach: 1, SoLuong: 2 }, { MaSach: 11, SoLuong: 1 }] },
  });
  assert.equal(r.status, 400);
  assert.ok(r.body.error.includes(hetHang.TenSach), `thông báo phải nêu tên sách: ${r.body.error}`);

  assert.equal((await laySach(1)).SoLuongTon, conHang.SoLuongTon);
  assert.equal((await laySach(11)).SoLuongTon, 0);
  assert.equal((await layKhach(2)).DiemTichLuy, khachTruoc.DiemTichLuy);
  assert.equal(await soHoaDon(), soHDTruoc);
});

test('Lập hóa đơn: giá lấy từ server, MaNV từ JWT, trừ tồn, TongTien khớp chi tiết, cộng điểm', async () => {
  const s1 = await laySach(5);
  const s2 = await laySach(17);
  const khach = await layKhach(1);
  const r = await ctx.goi('POST', '/hoadon', {
    token: bh(),
    body: {
      MaKH: 1,
      ChiTiet: [{ MaSach: 5, SoLuong: 2, DonGia: 1 }, { MaSach: 17, SoLuong: 1, DonGia: 1 }],
      MaNV: 1,
      TongTien: 5,
    },
  });
  assert.equal(r.status, 201);
  const tong = 2 * s1.GiaBan + s2.GiaBan;
  assert.equal(r.body.data.TongTien, tong);
  assert.equal(r.body.data.DiemCong, Math.floor(tong / 10000));

  const ct = await ctx.goi('GET', `/hoadon/${r.body.data.MaHD}`, { token: bh() });
  assert.equal(ct.status, 200);
  assert.equal(ct.body.data[0].TenNV, 'Trần Thị Bình', 'MaNV phải lấy từ JWT của banhang');
  assert.equal(ct.body.data.reduce((t, d) => t + d.ThanhTien, 0), tong);
  assert.ok(ct.body.data.every((d) => d.ThanhTien === d.SoLuong * d.DonGia));

  const tt = await ctx.goi('GET', `/hoadon/${r.body.data.MaHD}/tong-tien`, { token: bh() });
  assert.equal(tt.body.data.TongTien, tong);

  assert.equal((await laySach(5)).SoLuongTon, s1.SoLuongTon - 2);
  assert.equal((await laySach(17)).SoLuongTon, s2.SoLuongTon - 1);
  assert.equal((await layKhach(1)).DiemTichLuy, khach.DiemTichLuy + Math.floor(tong / 10000));
});

test('Lập hóa đơn sai: không có dòng, số lượng không dương, sách lặp đều 400', async () => {
  const sai = [
    { ChiTiet: [] },
    { ChiTiet: [{ MaSach: 1, SoLuong: 0 }] },
    { ChiTiet: [{ MaSach: 1, SoLuong: -1 }] },
    { ChiTiet: [{ MaSach: 1, SoLuong: 1.5 }] },
    { ChiTiet: [{ MaSach: 1, SoLuong: 1 }, { MaSach: 1, SoLuong: 2 }] },
    { MaKH: 99999, ChiTiet: [{ MaSach: 1, SoLuong: 1 }] },
  ];
  const tonTruoc = (await laySach(1)).SoLuongTon;
  for (const body of sai) {
    const r = await ctx.goi('POST', '/hoadon', { token: bh(), body });
    assert.equal(r.status, 400, JSON.stringify(body));
  }
  assert.equal((await laySach(1)).SoLuongTon, tonTruoc);
});

test('Lập rồi hủy một hóa đơn hôm nay: tồn kho và điểm trở về như trước', async () => {
  const s1 = await laySach(4);
  const s2 = await laySach(10);
  const khach = await layKhach(3);
  const soHDTruoc = await soHoaDon();

  const lap = await ctx.goi('POST', '/hoadon', {
    token: bh(),
    body: { MaKH: 3, ChiTiet: [{ MaSach: 4, SoLuong: 3 }, { MaSach: 10, SoLuong: 2 }] },
  });
  assert.equal(lap.status, 201);
  assert.notEqual((await layKhach(3)).DiemTichLuy, khach.DiemTichLuy);

  const huy = await ctx.goi('DELETE', `/hoadon/${lap.body.data.MaHD}`, { token: ql() });
  assert.equal(huy.status, 200, huy.text);

  assert.equal((await laySach(4)).SoLuongTon, s1.SoLuongTon);
  assert.equal((await laySach(10)).SoLuongTon, s2.SoLuongTon);
  assert.equal((await layKhach(3)).DiemTichLuy, khach.DiemTichLuy);
  assert.equal(await soHoaDon(), soHDTruoc);
  assert.equal((await ctx.goi('GET', `/hoadon/${lap.body.data.MaHD}`, { token: ql() })).status, 404);
});

test('Hủy hóa đơn hôm qua: 400; BanHang không được hủy: 403', async () => {
  const homQua = congNgay(homNayVN(), -1);
  const r = await ctx.goi('GET', `/hoadon?tungay=${homQua}&denngay=${homQua}`, { token: ql() });
  assert.ok(r.body.data.length > 0, 'dữ liệu mẫu phải có hóa đơn hôm qua');
  const MaHD = r.body.data[0].MaHD;

  const huy = await ctx.goi('DELETE', `/hoadon/${MaHD}`, { token: ql() });
  assert.equal(huy.status, 400);
  assert.equal((await ctx.goi('GET', `/hoadon/${MaHD}`, { token: ql() })).status, 200);

  const homNay = await ctx.goi('GET', `/hoadon?tungay=${homNayVN()}&denngay=${homNayVN()}`, { token: ql() });
  assert.ok(homNay.body.data.length >= 1, 'dữ liệu mẫu phải có hóa đơn hôm nay');
  const bhHuy = await ctx.goi('DELETE', `/hoadon/${homNay.body.data[0].MaHD}`, { token: bh() });
  assert.equal(bhHuy.status, 403);
});

test('Hủy hóa đơn khi khách không còn đủ điểm: 400, giữ nguyên tồn, điểm và hóa đơn', async () => {
  const kh = (await ctx.goi('POST', '/khachhang', { token: bh(), body: { HoTen: 'Khách thử', SDT: '0999000111' } })).body.data;
  const lap = await ctx.goi('POST', '/hoadon', {
    token: bh(),
    body: { MaKH: kh.MaKH, ChiTiet: [{ MaSach: 26, SoLuong: 2 }] },
  });
  assert.equal(lap.status, 201);
  // Không có API nào làm giảm điểm, nên chỉnh thẳng trong kho dữ liệu mock để tạo tình huống thiếu điểm.
  const { layDb } = require('../src/repositories/mock/_db');
  layDb().KhachHang.find((k) => k.MaKH === kh.MaKH).DiemTichLuy = 10;
  const tonSau = (await laySach(26)).SoLuongTon;

  const huy = await ctx.goi('DELETE', `/hoadon/${lap.body.data.MaHD}`, { token: ql() });
  assert.equal(huy.status, 400);
  assert.match(huy.body.error, /không đủ/);
  assert.equal((await laySach(26)).SoLuongTon, tonSau, 'tồn kho không được hoàn khi hủy thất bại');
  assert.equal((await layKhach(kh.MaKH)).DiemTichLuy, 10);
  assert.equal((await ctx.goi('GET', `/hoadon/${lap.body.data.MaHD}`, { token: ql() })).status, 200);
});

test('Nhập kho 3 dòng, dòng cuối giá nhập cao hơn giá bán: 400, hai dòng đầu cũng không được cộng', async () => {
  const [a, b, c] = [await laySach(1), await laySach(2), await laySach(3)];
  const r = await ctx.goi('POST', '/kho/nhap', {
    token: kho(),
    body: {
      ChiTiet: [
        { MaSach: 1, SoLuong: 10, GiaNhap: a.GiaNhap - 1000 },
        { MaSach: 2, SoLuong: 5, GiaNhap: b.GiaNhap + 1000 },
        { MaSach: 3, SoLuong: 7, GiaNhap: c.GiaBan + 5000 },
      ],
    },
  });
  assert.equal(r.status, 400);
  for (const truoc of [a, b, c]) {
    const sau = await laySach(truoc.MaSach);
    assert.equal(sau.SoLuongTon, truoc.SoLuongTon, `tồn sách ${truoc.MaSach} không được đổi`);
    assert.equal(sau.GiaNhap, truoc.GiaNhap, `giá nhập sách ${truoc.MaSach} không được đổi`);
  }
});

test('Nhập kho hợp lệ: cộng tồn và ghi giá nhập mới; số lượng hoặc giá nhập <= 0 thì 400', async () => {
  const a = await laySach(6);
  const r = await ctx.goi('POST', '/kho/nhap', {
    token: kho(),
    body: { ChiTiet: [{ MaSach: 6, SoLuong: 20, GiaNhap: 90000 }] },
  });
  assert.equal(r.status, 201);
  const sau = await laySach(6);
  assert.equal(sau.SoLuongTon, a.SoLuongTon + 20);
  assert.equal(sau.GiaNhap, 90000);

  for (const dong of [{ MaSach: 6, SoLuong: 0, GiaNhap: 90000 }, { MaSach: 6, SoLuong: 1, GiaNhap: 0 }]) {
    assert.equal((await ctx.goi('POST', '/kho/nhap', { token: kho(), body: { ChiTiet: [dong] } })).status, 400);
  }
});

test('Tăng lương làm một người vượt trần: 400, không ai đổi lương', async () => {
  const truoc = (await ctx.goi('GET', '/nhanvien/luong', { token: ql() })).body.data;
  const r = await ctx.goi('PUT', '/nhanvien/tang-luong', { token: ql(), body: { ChucVu: 'QuanLy', PhanTram: 60 } });
  assert.equal(r.status, 400);
  const sau = (await ctx.goi('GET', '/nhanvien/luong', { token: ql() })).body.data;
  assert.deepEqual(sau, truoc);
});

test('Tăng lương hợp lệ trả số người được tăng; PhanTram <= 0 thì 400', async () => {
  const r = await ctx.goi('PUT', '/nhanvien/tang-luong', { token: ql(), body: { ChucVu: 'Kho', PhanTram: 10 } });
  assert.equal(r.status, 200);
  assert.equal(r.body.data.SoNguoiDuocTang, 2);
  const luong = (await ctx.goi('GET', '/nhanvien/luong', { token: ql() })).body.data;
  assert.equal(luong.find((x) => x.MaNV === 3).Luong, 9350000);
  assert.equal(
    (await ctx.goi('PUT', '/nhanvien/tang-luong', { token: ql(), body: { ChucVu: 'Kho', PhanTram: 0 } })).status,
    400,
  );
});

test('Xóa thể loại còn sách, xóa nhân viên đã lập hóa đơn, thêm SĐT trùng: đều 400', async () => {
  const xoaTL = await ctx.goi('DELETE', '/theloai/1', { token: ql() });
  assert.equal(xoaTL.status, 400);
  assert.ok(xoaTL.body.error);

  const xoaNV = await ctx.goi('DELETE', '/nhanvien/2', { token: ql() });
  assert.equal(xoaNV.status, 400);
  assert.ok(xoaNV.body.error);

  const trung = await ctx.goi('POST', '/khachhang', { token: bh(), body: { HoTen: 'Ai đó', SDT: '0901234567' } });
  assert.equal(trung.status, 400);
  assert.ok(trung.body.error);

  const suaTrung = await ctx.goi('PUT', '/khachhang/2', { token: bh(), body: { HoTen: 'Trần Văn Minh', SDT: '0901234567' } });
  assert.equal(suaTrung.status, 400);
});

test('SĐT phải đúng 10 chữ số và bắt đầu bằng 0', async () => {
  for (const SDT of ['123456789', '1234567890', '090123456', '09012345678', '09012a4567']) {
    const r = await ctx.goi('POST', '/khachhang', { token: bh(), body: { HoTen: 'Khách', SDT } });
    assert.equal(r.status, 400, SDT);
  }
  const ok = await ctx.goi('POST', '/khachhang', { token: bh(), body: { HoTen: 'Khách mới', SDT: '0911222333' } });
  assert.equal(ok.status, 201);
  assert.equal(ok.body.data.DiemTichLuy, 0);
});

test('Gộp khách: chuyển hóa đơn, cộng dồn điểm, xóa khách bị bỏ; mã trùng hoặc không tồn tại thì 400', async () => {
  const giu = await layKhach(1);
  const bo = await layKhach(12);
  const lsBo = (await ctx.goi('GET', '/khachhang/12/lich-su', { token: ql() })).body.data;
  const lsGiu = (await ctx.goi('GET', '/khachhang/1/lich-su', { token: ql() })).body.data;

  const r = await ctx.goi('POST', '/khachhang/gop', { token: ql(), body: { MaKHGiu: 1, MaKHBo: 12 } });
  assert.equal(r.status, 200);
  assert.equal((await layKhach(1)).DiemTichLuy, giu.DiemTichLuy + bo.DiemTichLuy);
  assert.equal(await layKhach(12), undefined);
  const lsSau = (await ctx.goi('GET', '/khachhang/1/lich-su', { token: ql() })).body.data;
  assert.equal(lsSau.length, lsGiu.length + lsBo.length);
  assert.equal((await ctx.goi('GET', '/khachhang/12/lich-su', { token: ql() })).status, 404);

  assert.equal((await ctx.goi('POST', '/khachhang/gop', { token: ql(), body: { MaKHGiu: 1, MaKHBo: 1 } })).status, 400);
  assert.equal((await ctx.goi('POST', '/khachhang/gop', { token: ql(), body: { MaKHGiu: 1, MaKHBo: 999 } })).status, 400);
  assert.equal((await ctx.goi('POST', '/khachhang/gop', { token: bh(), body: { MaKHGiu: 1, MaKHBo: 2 } })).status, 403);
});

test('Chuyển thể loại: chuyển hết sách rồi xóa thể loại cũ; xóa thể loại rỗng được', async () => {
  const tl = (await ctx.goi('GET', '/theloai', { token: ql() })).body.data;
  const cu = tl.find((t) => t.MaTL === 5);
  const moi = tl.find((t) => t.MaTL === 4);
  const r = await ctx.goi('POST', '/theloai/chuyen', { token: ql(), body: { MaTLCu: 5, MaTLMoi: 4 } });
  assert.equal(r.status, 200);
  assert.equal(r.body.data.SoSachChuyen, cu.SoDauSach);
  const sau = (await ctx.goi('GET', '/theloai', { token: ql() })).body.data;
  assert.equal(sau.find((t) => t.MaTL === 5), undefined);
  assert.equal(sau.find((t) => t.MaTL === 4).SoDauSach, moi.SoDauSach + cu.SoDauSach);

  const them = await ctx.goi('POST', '/theloai', { token: ql(), body: { TenTL: 'Tôn giáo' } });
  assert.equal(them.status, 201);
  assert.equal((await ctx.goi('POST', '/theloai', { token: ql(), body: { TenTL: 'tôn giáo' } })).status, 400);
  assert.equal((await ctx.goi('DELETE', `/theloai/${them.body.data.MaTL}`, { token: ql() })).status, 200);
});

test('Thêm sách: tồn ban đầu 0, giá bán phải lớn hơn giá nhập; sửa không đổi tồn và giá nhập', async () => {
  const sai = await ctx.goi('POST', '/sach', {
    token: ql(), body: { TenSach: 'Sách thử', TacGia: 'Tác giả', MaTL: 1, GiaNhap: 50000, GiaBan: 50000 },
  });
  assert.equal(sai.status, 400);
  const them = await ctx.goi('POST', '/sach', {
    token: ql(), body: { TenSach: 'Sách thử', TacGia: 'Tác giả', MaTL: 1, GiaNhap: 50000, GiaBan: 70000, SoLuongTon: 99 },
  });
  assert.equal(them.status, 201);
  assert.equal(them.body.data.SoLuongTon, 0);

  const sua = await ctx.goi('PUT', `/sach/${them.body.data.MaSach}`, {
    token: ql(), body: { TenSach: 'Sách thử 2', TacGia: 'Tác giả', MaTL: 2, GiaBan: 80000, GiaNhap: 1, SoLuongTon: 50 },
  });
  assert.equal(sua.status, 200);
  assert.equal(sua.body.data.GiaNhap, 50000);
  assert.equal(sua.body.data.SoLuongTon, 0);
  assert.equal(sua.body.data.TenTL, 'Văn học nước ngoài');
  assert.equal((await ctx.goi('PUT', `/sach/${them.body.data.MaSach}`, {
    token: ql(), body: { TenSach: 'x', TacGia: 'y', MaTL: 2, GiaBan: 40000 },
  })).status, 400);
});

test('Sách sắp hết: tồn < 10, tăng dần; giá trị tồn kho = tổng GiaNhap × SoLuongTon', async () => {
  const sapHet = (await ctx.goi('GET', '/sach/sap-het', { token: kho() })).body.data;
  assert.ok(sapHet.length >= 5);
  assert.ok(sapHet.every((s) => s.SoLuongTon < 10 && s.TenTL && typeof s.GiaNhap === 'number'));
  for (let i = 1; i < sapHet.length; i += 1) assert.ok(sapHet[i - 1].SoLuongTon <= sapHet[i].SoLuongTon);

  const ds = (await ctx.goi('GET', '/sach', { token: kho() })).body.data;
  const toanKho = ds.reduce((t, s) => t + s.GiaNhap * s.SoLuongTon, 0);
  assert.equal((await ctx.goi('GET', '/kho/gia-tri', { token: kho() })).body.data.GiaTri, toanKho);
  const tl1 = ds.filter((s) => s.MaTL === 1).reduce((t, s) => t + s.GiaNhap * s.SoLuongTon, 0);
  assert.equal((await ctx.goi('GET', '/kho/gia-tri?matl=1', { token: kho() })).body.data.GiaTri, tl1);
});

test('Báo cáo: khoảng ngày ngược thì 400; tổng doanh thu 12 tháng khớp tổng hóa đơn', async () => {
  const nguoc = await ctx.goi('GET', '/baocao/khoang?tungay=2026-12-31&denngay=2026-01-01', { token: ql() });
  assert.equal(nguoc.status, 400);
  const thang = (await ctx.goi('GET', '/baocao/doanh-thu', { token: ql() })).body.data;
  const hd = (await ctx.goi('GET', '/hoadon', { token: ql() })).body.data;
  assert.equal(thang.reduce((t, x) => t + x.DoanhThu, 0), hd.reduce((t, x) => t + x.TongTien, 0));
  assert.equal(thang.reduce((t, x) => t + x.SoHoaDon, 0), hd.length);
  assert.ok(thang.length >= 12, 'hóa đơn mẫu phải trải 12 tháng');

  const hn = homNayVN();
  const k = (await ctx.goi('GET', `/baocao/khoang?tungay=${hn}&denngay=${hn}`, { token: ql() })).body.data;
  assert.ok(k.TongDoanhThu > 0);
  assert.equal(k.TongDoanhThu, k.ChiTiet.reduce((t, x) => t + x.DoanhThu, 0));

  const [nam, thg] = hn.split('-').map(Number);
  const banChay = (await ctx.goi('GET', `/baocao/ban-chay?thang=${thg}&nam=${nam}`, { token: ql() })).body.data;
  assert.ok(banChay.length > 0 && banChay.length <= 10);
});

test('Dữ liệu mẫu: TongTien mọi hóa đơn khớp chi tiết, đủ hạng khách', async () => {
  const hd = (await ctx.goi('GET', '/hoadon', { token: ql() })).body.data;
  assert.ok(hd.length >= 55);
  for (const h of hd) {
    const tt = (await ctx.goi('GET', `/hoadon/${h.MaHD}/tong-tien`, { token: ql() })).body.data.TongTien;
    assert.equal(tt, h.TongTien, `hóa đơn ${h.MaHD}`);
  }
  const hang = new Set((await ctx.goi('GET', '/khachhang', { token: ql() })).body.data.map((k) => k.Hang));
  assert.deepEqual([...hang].sort(), ['Bạc', 'Thường', 'Vàng']);
  assert.equal((await ctx.goi('GET', '/hoadon/diem?tongtien=129999', { token: bh() })).body.data.Diem, 12);
});
