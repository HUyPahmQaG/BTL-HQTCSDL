// Lưu phiên đăng nhập trong localStorage của trình duyệt.

const KHOA_TOKEN = 'nhasach_token';
const KHOA_NHAN_VIEN = 'nhasach_nhanvien';

const coTrinhDuyet = () => typeof window !== 'undefined';

export function layToken() {
  return coTrinhDuyet() ? window.localStorage.getItem(KHOA_TOKEN) : null;
}

export function layNhanVien() {
  if (!coTrinhDuyet()) return null;
  try {
    return JSON.parse(window.localStorage.getItem(KHOA_NHAN_VIEN) || 'null');
  } catch {
    return null;
  }
}

export function luuPhien(token, nhanVien) {
  window.localStorage.setItem(KHOA_TOKEN, token);
  window.localStorage.setItem(KHOA_NHAN_VIEN, JSON.stringify(nhanVien));
}

export function xoaPhien() {
  if (!coTrinhDuyet()) return;
  window.localStorage.removeItem(KHOA_TOKEN);
  window.localStorage.removeItem(KHOA_NHAN_VIEN);
}

/** Token đã hết hạn chưa (đọc trường exp trong JWT, không kiểm tra chữ ký). */
export function tokenHetHan(token) {
  try {
    const phan = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const { exp } = JSON.parse(atob(phan));
    return typeof exp === 'number' && exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}
