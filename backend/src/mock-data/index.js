// Dữ liệu mẫu cho tầng repository mock.
// Gọi taoDuLieuMau() mỗi lần khởi động để dữ liệu trở về ban đầu.
// Ngày hóa đơn tính tương đối so với "bây giờ"; số ngẫu nhiên có hạt giống cố định
// nên lần chạy nào cũng ra cùng một bộ hóa đơn.

const { bamMatKhau } = require('../utils/bam');
const { ngayVN, batDauNgayVN, congNgay } = require('../utils/thoiGian');

const MAT_KHAU_DEMO = '123456';

const THE_LOAI = [
  'Văn học Việt Nam',
  'Văn học nước ngoài',
  'Thiếu nhi',
  'Kỹ năng sống',
  'Kinh tế',
  'Khoa học - Lịch sử',
];

// [TenSach, TacGia, MaTL, GiaNhap, GiaBan, SoLuongTon]
const SACH = [
  ['Số đỏ', 'Vũ Trọng Phụng', 1, 52000, 75000, 34],
  ['Dế Mèn phiêu lưu ký', 'Tô Hoài', 3, 35000, 50000, 48],
  ['Tắt đèn', 'Ngô Tất Tố', 1, 38000, 55000, 7],
  ['Truyện Kiều', 'Nguyễn Du', 1, 60000, 89000, 25],
  ['Cho tôi xin một vé đi tuổi thơ', 'Nguyễn Nhật Ánh', 1, 56000, 80000, 41],
  ['Tôi thấy hoa vàng trên cỏ xanh', 'Nguyễn Nhật Ánh', 1, 88000, 125000, 3],
  ['Mắt biếc', 'Nguyễn Nhật Ánh', 1, 77000, 110000, 22],
  ['Nỗi buồn chiến tranh', 'Bảo Ninh', 1, 75000, 108000, 12],
  ['Chí Phèo', 'Nam Cao', 1, 30000, 45000, 9],
  ['Nhà giả kim', 'Paulo Coelho', 2, 55000, 79000, 30],
  ['Ông già và biển cả', 'Ernest Hemingway', 2, 42000, 62000, 0],
  ['Rừng Na Uy', 'Haruki Murakami', 2, 98000, 140000, 15],
  ['Không gia đình', 'Hector Malot', 2, 85000, 120000, 18],
  ['Hoàng tử bé', 'Antoine de Saint-Exupéry', 3, 48000, 69000, 27],
  ['Totto-chan bên cửa sổ', 'Kuroyanagi Tetsuko', 3, 62000, 90000, 5],
  ['Kính vạn hoa (tập 1)', 'Nguyễn Nhật Ánh', 3, 40000, 58000, 36],
  ['Đắc nhân tâm', 'Dale Carnegie', 4, 60000, 86000, 52],
  ['Tuổi trẻ đáng giá bao nhiêu', 'Rosie Nguyễn', 4, 56000, 80000, 4],
  ['Hạt giống tâm hồn', 'Nhiều tác giả', 4, 33000, 48000, 29],
  ['Đời ngắn đừng ngủ dài', 'Robin Sharma', 4, 50000, 72000, 14],
  ['Cà phê cùng Tony', 'Tony Buổi Sáng', 4, 52000, 75000, 20],
  ['Dạy con làm giàu', 'Robert Kiyosaki', 5, 68000, 98000, 17],
  ['Nghĩ giàu và làm giàu', 'Napoleon Hill', 5, 75000, 108000, 8],
  ['Quốc gia khởi nghiệp', 'Dan Senor, Saul Singer', 5, 105000, 150000, 11],
  ['Tư duy nhanh và chậm', 'Daniel Kahneman', 5, 150000, 215000, 13],
  ['Sapiens: Lược sử loài người', 'Yuval Noah Harari', 6, 175000, 250000, 19],
  ['Việt Nam sử lược', 'Trần Trọng Kim', 6, 120000, 170000, 10],
  ['Lược sử thời gian', 'Stephen Hawking', 6, 80000, 115000, 6],
  ['Súng, vi trùng và thép', 'Jared Diamond', 6, 160000, 230000, 16],
  ['Đất rừng phương Nam', 'Đoàn Giỏi', 3, 58000, 85000, 23],
];

// [HoTen, ChucVu, Luong, TenDangNhap]
const NHAN_VIEN = [
  ['Nguyễn Văn An', 'QuanLy', 25000000, 'quanly'],
  ['Trần Thị Bình', 'BanHang', 9000000, 'banhang'],
  ['Lê Văn Cường', 'Kho', 8500000, 'kho'],
  ['Phạm Thị Dung', 'BanHang', 8800000, 'banhang2'],
  ['Hoàng Minh Đức', 'Kho', 8200000, 'kho2'],
  ['Vũ Thị Hà', 'QuanLy', 32000000, 'quanly2'],
];

// [HoTen, SDT, điểm có từ trước khi có dữ liệu hóa đơn mẫu]
// Khách 1 và 12 là một cặp hồ sơ trùng người (cùng tên, hai số điện thoại) để thử gộp khách.
const KHACH_HANG = [
  ['Nguyễn Thị Lan', '0901234567', 0],
  ['Trần Văn Minh', '0912345678', 130],
  ['Lê Thị Ngọc', '0987654321', 520],
  ['Phạm Quốc Bảo', '0934567890', 0],
  ['Đỗ Thị Thu', '0978123456', 90],
  ['Bùi Văn Hùng', '0965432187', 0],
  ['Ngô Thanh Tâm', '0923456781', 470],
  ['Đặng Thị Mai', '0945678123', 0],
  ['Hồ Văn Phúc', '0956781234', 110],
  ['Lý Thị Hồng', '0389123456', 0],
  ['Võ Minh Khoa', '0868123456', 0],
  ['Nguyễn Thị Lan', '0909876543', 0],
];

// Nhân viên lập hóa đơn mẫu: 2 nhân viên bán hàng và 1 quản lý.
const NGUOI_LAP = [2, 2, 4, 4, 1];

/** Bộ sinh số ngẫu nhiên có hạt giống (mulberry32). */
function taoNgauNhien(hatGiong) {
  let a = hatGiong >>> 0;
  return function ngauNhien() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function taoDuLieuMau(bayGio = new Date()) {
  const rnd = taoNgauNhien(20261223);
  const soNguyen = (min, max) => min + Math.floor(rnd() * (max - min + 1));

  const TheLoai = THE_LOAI.map((TenTL, i) => ({ MaTL: i + 1, TenTL }));

  const Sach = SACH.map(([TenSach, TacGia, MaTL, GiaNhap, GiaBan, SoLuongTon], i) => ({
    MaSach: i + 1, TenSach, TacGia, MaTL, GiaNhap, GiaBan, SoLuongTon,
  }));

  const matKhauBam = bamMatKhau(MAT_KHAU_DEMO);
  const NhanVien = NHAN_VIEN.map(([HoTen, ChucVu, Luong, TenDangNhap], i) => ({
    MaNV: i + 1, HoTen, ChucVu, Luong, TenDangNhap, MatKhau: matKhauBam,
  }));

  const KhachHang = KHACH_HANG.map(([HoTen, SDT, diemCu], i) => ({
    MaKH: i + 1, HoTen, SDT, DiemTichLuy: diemCu,
  }));

  // Thời điểm lập: 3 hóa đơn hôm nay, 57 hóa đơn rải đều từ hôm qua tới 364 ngày trước.
  const homNay = ngayVN(bayGio);
  const dauHomNay = batDauNgayVN(homNay).getTime();
  const thoiDiem = [];
  // Hóa đơn hôm nay nằm từ 8 giờ sáng tới hiện tại (nếu chưa tới 8 giờ thì từ 0 giờ).
  const tamGio = dauHomNay + 8 * 3600000;
  const moCua = bayGio.getTime() > tamGio ? tamGio : dauHomNay;
  const daQua = bayGio.getTime() - moCua;
  for (let k = 1; k <= 3; k += 1) {
    const t = moCua + Math.floor((daQua * k) / 4);
    thoiDiem.push(new Date(t - (t % 1000)));
  }
  for (let i = 0; i < 57; i += 1) {
    const soNgayTruoc = 1 + Math.floor((i * 363) / 56);
    const ngay = congNgay(homNay, -soNgayTruoc);
    const phut = soNguyen(8 * 60, 21 * 60 + 30);
    thoiDiem.push(new Date(batDauNgayVN(ngay).getTime() + phut * 60000));
  }
  thoiDiem.sort((a, b) => a - b);

  // Khách của từng hóa đơn: khoảng 40% là khách vãng lai (null).
  const khachCuaHoaDon = () => (rnd() < 0.4 ? null : soNguyen(1, KhachHang.length));

  const HoaDon = [];
  const ChiTietHoaDon = [];
  thoiDiem.forEach((t, i) => {
    const MaHD = i + 1;
    const soDong = soNguyen(1, 3);
    const daChon = new Set();
    let TongTien = 0;
    while (daChon.size < soDong) {
      const sach = Sach[soNguyen(0, Sach.length - 1)];
      if (daChon.has(sach.MaSach)) continue;
      daChon.add(sach.MaSach);
      const SoLuong = soNguyen(1, 3);
      ChiTietHoaDon.push({ MaHD, MaSach: sach.MaSach, SoLuong, DonGia: sach.GiaBan });
      TongTien += SoLuong * sach.GiaBan;
    }
    const MaKH = khachCuaHoaDon();
    HoaDon.push({
      MaHD,
      NgayLap: t.toISOString(),
      MaNV: NGUOI_LAP[i % NGUOI_LAP.length],
      MaKH,
      TongTien,
    });
    if (MaKH !== null) {
      KhachHang[MaKH - 1].DiemTichLuy += Math.floor(TongTien / 10000);
    }
  });

  return {
    TheLoai,
    Sach,
    NhanVien,
    KhachHang,
    HoaDon,
    ChiTietHoaDon,
    // Giá trị IDENTITY hiện tại của từng bảng
    seq: {
      TheLoai: TheLoai.length,
      Sach: Sach.length,
      NhanVien: NhanVien.length,
      KhachHang: KhachHang.length,
      HoaDon: HoaDon.length,
    },
  };
}

module.exports = { taoDuLieuMau, MAT_KHAU_DEMO };
