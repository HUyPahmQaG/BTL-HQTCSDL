// Hàm kiểm tra tham số dùng trong routes: chỉ kiểm tra có đủ và đúng kiểu.
// Quy tắc nghiệp vụ (đủ tồn, trùng SĐT, giá bán > giá nhập...) nằm ở repository.

const { LoiThamSo } = require('../loi');
const { laNgayHopLe } = require('../utils/thoiGian');

/** Chuỗi bắt buộc, đã cắt khoảng trắng hai đầu. */
function chuoiBatBuoc(giaTri, tenHienThi) {
  if (typeof giaTri !== 'string' || giaTri.trim() === '') {
    throw new LoiThamSo(`Vui lòng nhập ${tenHienThi}`);
  }
  return giaTri.trim();
}

/** Chuỗi trong query, bỏ trống thì trả null (bỏ qua điều kiện). */
function chuoiTuyChon(giaTri) {
  if (typeof giaTri !== 'string') return null;
  const s = giaTri.trim();
  return s === '' ? null : s;
}

/** Số nguyên trong body JSON (phải là kiểu number). */
function soNguyen(giaTri, tenHienThi) {
  if (typeof giaTri !== 'number' || !Number.isInteger(giaTri)) {
    throw new LoiThamSo(`${tenHienThi} phải là số nguyên`);
  }
  return giaTri;
}

/** Số (có thể thập phân) trong body JSON. */
function so(giaTri, tenHienThi) {
  if (typeof giaTri !== 'number' || !Number.isFinite(giaTri)) {
    throw new LoiThamSo(`${tenHienThi} phải là số`);
  }
  return giaTri;
}

/** Số nguyên trong query string; bỏ trống thì null (khi không bắt buộc). */
function soNguyenQuery(giaTri, tenHienThi, batBuoc = false) {
  if (giaTri === undefined || giaTri === null || String(giaTri).trim() === '') {
    if (batBuoc) throw new LoiThamSo(`Thiếu tham số ${tenHienThi}`);
    return null;
  }
  const s = String(giaTri).trim();
  if (!/^-?\d+$/.test(s)) throw new LoiThamSo(`${tenHienThi} phải là số nguyên`);
  return Number(s);
}

/** Mã trên đường dẫn (/:id): số nguyên dương. */
function maTrenDuongDan(giaTri) {
  if (!/^\d+$/.test(String(giaTri)) || Number(giaTri) <= 0) {
    throw new LoiThamSo('Mã không hợp lệ');
  }
  return Number(giaTri);
}

/** Ngày 'YYYY-MM-DD' trong query; bỏ trống thì null (khi không bắt buộc). */
function ngayQuery(giaTri, tenHienThi, batBuoc = false) {
  const s = chuoiTuyChon(giaTri);
  if (s === null) {
    if (batBuoc) throw new LoiThamSo(`Thiếu ${tenHienThi}`);
    return null;
  }
  if (!laNgayHopLe(s)) throw new LoiThamSo(`${tenHienThi} phải có dạng YYYY-MM-DD`);
  return s;
}

/** Danh sách dòng chi tiết: mảng không rỗng gồm các object. */
function mangChiTiet(giaTri) {
  if (!Array.isArray(giaTri) || giaTri.length === 0) {
    throw new LoiThamSo('Cần ít nhất một dòng chi tiết');
  }
  giaTri.forEach((dong, i) => {
    if (typeof dong !== 'object' || dong === null || Array.isArray(dong)) {
      throw new LoiThamSo(`Dòng ${i + 1} không hợp lệ`);
    }
  });
  return giaTri;
}

/** Thân request luôn là object để đọc an toàn. */
function than(req) {
  return req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {};
}

module.exports = {
  chuoiBatBuoc, chuoiTuyChon, soNguyen, so, soNguyenQuery, maTrenDuongDan, ngayQuery, mangChiTiet, than,
};
