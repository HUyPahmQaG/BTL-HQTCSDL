// Múi giờ nghiệp vụ: Asia/Ho_Chi_Minh (UTC+7, không có giờ mùa hè).
// NgayLap lưu dạng chuỗi ISO (thời điểm UTC). Mọi phép so "ngày" đều quy về giờ Việt Nam.

const LECH_VN_MS = 7 * 60 * 60 * 1000;

/** Chuỗi 'YYYY-MM-DD' theo giờ Việt Nam của một thời điểm. */
function ngayVN(thoiDiem) {
  const d = thoiDiem instanceof Date ? thoiDiem : new Date(thoiDiem);
  return new Date(d.getTime() + LECH_VN_MS).toISOString().slice(0, 10);
}

/** { Thang, Nam } theo giờ Việt Nam. */
function thangNamVN(thoiDiem) {
  const s = ngayVN(thoiDiem);
  return { Nam: Number(s.slice(0, 4)), Thang: Number(s.slice(5, 7)) };
}

/** Hôm nay theo giờ Việt Nam, dạng 'YYYY-MM-DD'. */
function homNayVN() {
  return ngayVN(new Date());
}

/** Thời điểm 00:00 giờ Việt Nam của ngày 'YYYY-MM-DD'. */
function batDauNgayVN(ngay) {
  return new Date(`${ngay}T00:00:00+07:00`);
}

/** Cộng/trừ số ngày cho chuỗi 'YYYY-MM-DD'. */
function congNgay(ngay, soNgay) {
  const d = new Date(`${ngay}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + soNgay);
  return d.toISOString().slice(0, 10);
}

/** Kiểm tra chuỗi là ngày hợp lệ dạng 'YYYY-MM-DD'. */
function laNgayHopLe(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

module.exports = { ngayVN, thangNamVN, homNayVN, batDauNgayVN, congNgay, laNgayHopLe };
