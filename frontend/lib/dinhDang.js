// Định dạng hiển thị: tiền "125.000 đ", ngày "dd/MM/yyyy" theo giờ Việt Nam.

const MUI_GIO = 'Asia/Ho_Chi_Minh';

/** 125000 -> "125.000 đ" */
export function tien(so) {
  if (so === null || so === undefined || Number.isNaN(Number(so))) return '';
  const n = Math.round(Number(so));
  const am = n < 0 ? '-' : '';
  return `${am}${String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')} đ`;
}

/** 1234 -> "1.234" */
export function soDem(so) {
  return String(Math.round(Number(so) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function cacPhan(thoiDiem) {
  const d = thoiDiem instanceof Date ? thoiDiem : new Date(thoiDiem);
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: MUI_GIO,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(d);
  const lay = (loai) => parts.find((p) => p.type === loai)?.value;
  return { nam: lay('year'), thang: lay('month'), ngay: lay('day'), gio: lay('hour'), phut: lay('minute') };
}

/** Thời điểm ISO -> "dd/MM/yyyy" (giờ Việt Nam) */
export function ngay(thoiDiem) {
  if (!thoiDiem) return '';
  const p = cacPhan(thoiDiem);
  return `${p.ngay}/${p.thang}/${p.nam}`;
}

/** Thời điểm ISO -> "dd/MM/yyyy HH:mm" (giờ Việt Nam) */
export function ngayGio(thoiDiem) {
  if (!thoiDiem) return '';
  const p = cacPhan(thoiDiem);
  return `${p.ngay}/${p.thang}/${p.nam} ${p.gio}:${p.phut}`;
}

/** Thời điểm -> "YYYY-MM-DD" theo giờ Việt Nam (dùng cho ô chọn ngày và tham số API) */
export function ngayISO(thoiDiem = new Date()) {
  const p = cacPhan(thoiDiem);
  return `${p.nam}-${p.thang}-${p.ngay}`;
}

/** "YYYY-MM-DD" -> "dd/MM/yyyy" */
export function chuoiNgay(s) {
  if (!s) return '';
  const [y, m, d] = s.split('-');
  return `${d}/${m}/${y}`;
}

/** Cộng trừ ngày cho chuỗi "YYYY-MM-DD" */
export function congNgay(s, soNgay) {
  const d = new Date(`${s}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + soNgay);
  return d.toISOString().slice(0, 10);
}

export function laHomNay(thoiDiem) {
  return ngayISO(thoiDiem) === ngayISO(new Date());
}

export const TEN_VAI_TRO = { QuanLy: 'Quản lý', BanHang: 'Bán hàng', Kho: 'Kho' };

/** So khớp tìm kiếm không phân biệt hoa thường */
export function chuaChuoi(chuoi, tuKhoa) {
  const chuan = (x) => String(x ?? '').normalize('NFC').toLocaleLowerCase('vi');
  return chuan(chuoi).includes(chuan(tuKhoa).trim());
}
