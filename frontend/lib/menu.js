// Danh sách trang và vai trò được vào. Menu trái và chặn trang đều đọc từ đây.
// Ẩn menu chỉ để dễ dùng; backend vẫn kiểm tra quyền trên từng API.

const QL = 'QuanLy';
const BH = 'BanHang';
const KHO = 'Kho';
const TAT_CA = [QL, BH, KHO];

export const CAC_TRANG = [
  { href: '/', nhan: 'Trang chủ', vaiTro: TAT_CA, moTa: '' },
  { href: '/ban-hang', nhan: 'Bán hàng', vaiTro: [QL, BH], moTa: 'Tìm sách, lập hóa đơn, tích điểm cho khách' },
  { href: '/hoa-don', nhan: 'Hóa đơn', vaiTro: [QL, BH], moTa: 'Tra cứu và xem chi tiết hóa đơn đã lập' },
  { href: '/khach-hang', nhan: 'Khách hàng', vaiTro: [QL, BH], moTa: 'Thông tin khách, điểm tích lũy, lịch sử mua' },
  { href: '/sach', nhan: 'Sách', vaiTro: TAT_CA, moTa: 'Tra cứu sách theo tên, tác giả, thể loại' },
  { href: '/ton-kho', nhan: 'Tồn kho', vaiTro: [QL, KHO], moTa: 'Sách sắp hết hàng và giá trị hàng tồn' },
  { href: '/nhap-kho', nhan: 'Nhập kho', vaiTro: [QL, KHO], moTa: 'Nhập thêm sách, cập nhật giá nhập' },
  { href: '/the-loai', nhan: 'Thể loại', vaiTro: [QL], moTa: 'Thêm, sửa, xóa và chuyển thể loại sách' },
  { href: '/bao-cao', nhan: 'Báo cáo', vaiTro: [QL], moTa: 'Doanh thu theo tháng, theo ngày, sách bán chạy' },
  { href: '/nhan-vien', nhan: 'Nhân viên', vaiTro: [QL], moTa: 'Danh sách nhân viên, lương, tài khoản' },
];

/** Trang ứng với đường dẫn hiện tại (null nếu không có trong danh sách). */
export function timTrang(duongDan) {
  if (duongDan === '/') return CAC_TRANG[0];
  return CAC_TRANG.find((t) => t.href !== '/' && (duongDan === t.href || duongDan.startsWith(`${t.href}/`))) || null;
}

export function duocVao(trang, vaiTro) {
  return Boolean(trang && vaiTro && trang.vaiTro.includes(vaiTro));
}

export function trangCuaVaiTro(vaiTro) {
  return CAC_TRANG.filter((t) => t.vaiTro.includes(vaiTro));
}
