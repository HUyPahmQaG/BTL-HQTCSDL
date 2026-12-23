// Kho dữ liệu trong bộ nhớ dùng chung cho mọi repository mock.

const { taoDuLieuMau } = require('../../mock-data');

const kho = { db: taoDuLieuMau() };

/** Trả về "cơ sở dữ liệu" hiện tại. Luôn gọi lại hàm này, đừng giữ tham chiếu lâu. */
function layDb() {
  return kho.db;
}

/**
 * Chạy fn như một giao dịch: lỗi ở bất kỳ bước nào thì dữ liệu trở lại
 * đúng như trước khi gọi (giống BEGIN TRAN ... ROLLBACK).
 */
async function giaoDich(fn) {
  const banSao = structuredClone(kho.db);
  try {
    return await fn(kho.db);
  } catch (err) {
    kho.db = banSao;
    throw err;
  }
}

/** Lấy giá trị IDENTITY kế tiếp của một bảng. */
function maKeTiep(db, bang) {
  db.seq[bang] += 1;
  return db.seq[bang];
}

/** Đưa dữ liệu về ban đầu (dùng trong test). */
function datLaiDuLieu() {
  kho.db = taoDuLieuMau();
}

/** Sao chép để bên ngoài không sửa được dữ liệu trong kho. */
function banSao(giaTri) {
  return structuredClone(giaTri);
}

/** So khớp chuỗi chứa, không phân biệt hoa thường (giống COLLATE ... CI). */
function chua(chuoi, tuKhoa) {
  const chuan = (x) => String(x).normalize('NFC').toLocaleLowerCase('vi');
  return chuan(chuoi).includes(chuan(tuKhoa));
}

/** Hạng khách theo điểm tích lũy. */
function hangKhach(diem) {
  if (diem >= 500) return 'Vàng';
  if (diem >= 100) return 'Bạc';
  return 'Thường';
}

/** Quy đổi điểm từ tổng tiền: cứ 10.000 đ được 1 điểm. */
function diemQuyDoi(tongTien) {
  return Math.floor(tongTien / 10000);
}

module.exports = { layDb, giaoDich, maKeTiep, datLaiDuLieu, banSao, chua, hangKhach, diemQuyDoi };
