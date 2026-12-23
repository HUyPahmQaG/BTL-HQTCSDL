// Mọi lời gọi API của frontend đi qua file này:
// gắn token, đọc lỗi { error }, gặp 401 thì xóa phiên và về trang đăng nhập (trừ chính lời gọi đăng nhập).

import { layToken, xoaPhien } from './phien';

const GOC_API = `${(process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000').replace(/\/+$/, '')}/api`;

export class LoiApi extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'LoiApi';
    this.status = status;
  }
}

function taoUrl(duongDan, thamSo) {
  const url = new URL(GOC_API + duongDan);
  if (thamSo) {
    Object.entries(thamSo).forEach(([k, v]) => {
      if (v !== undefined && v !== null && String(v).trim() !== '') url.searchParams.set(k, String(v).trim());
    });
  }
  return url.toString();
}

async function goi(phuongThuc, duongDan, { thamSo, body } = {}) {
  const laDangNhap = duongDan === '/auth/login';
  const headers = { Accept: 'application/json' };
  const token = layToken();
  if (token && !laDangNhap) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  let res;
  try {
    res = await fetch(taoUrl(duongDan, thamSo), {
      method: phuongThuc,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: 'no-store',
    });
  } catch {
    throw new LoiApi('Không kết nối được máy chủ. Hãy kiểm tra backend đã chạy chưa.', 0);
  }

  let duLieu = null;
  try {
    duLieu = await res.json();
  } catch {
    duLieu = null;
  }

  if (res.status === 401 && !laDangNhap) {
    xoaPhien();
    if (typeof window !== 'undefined' && window.location.pathname !== '/dang-nhap') {
      window.location.assign('/dang-nhap?het-han=1');
    }
    throw new LoiApi(duLieu?.error || 'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại', 401);
  }

  if (!res.ok) {
    throw new LoiApi(duLieu?.error || `Có lỗi xảy ra (mã ${res.status})`, res.status);
  }
  return duLieu ? duLieu.data : null;
}

export const api = {
  get: (duongDan, thamSo) => goi('GET', duongDan, { thamSo }),
  post: (duongDan, body) => goi('POST', duongDan, { body: body ?? {} }),
  put: (duongDan, body) => goi('PUT', duongDan, { body: body ?? {} }),
  del: (duongDan) => goi('DELETE', duongDan),
};
