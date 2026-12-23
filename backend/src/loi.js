// Các loại lỗi dùng chung. Middleware xuLyLoi đọc thuộc tính status để trả mã HTTP.

/** Vi phạm quy tắc nghiệp vụ (sau này là RAISERROR/THROW trong procedure, trigger). HTTP 400. */
class LoiNghiepVu extends Error {
  constructor(thongBao) {
    super(thongBao);
    this.name = 'LoiNghiepVu';
    this.status = 400;
  }
}

/** Tham số gửi lên thiếu hoặc sai kiểu. HTTP 400. */
class LoiThamSo extends Error {
  constructor(thongBao) {
    super(thongBao);
    this.name = 'LoiThamSo';
    this.status = 400;
  }
}

/** Không tìm thấy bản ghi. HTTP 404. */
class LoiKhongTimThay extends Error {
  constructor(thongBao = 'Không tìm thấy dữ liệu') {
    super(thongBao);
    this.name = 'LoiKhongTimThay';
    this.status = 404;
  }
}

/** Thiếu, sai hoặc hết hạn token. HTTP 401. */
class LoiXacThuc extends Error {
  constructor(thongBao) {
    super(thongBao);
    this.name = 'LoiXacThuc';
    this.status = 401;
  }
}

/** Đúng người nhưng sai vai trò. HTTP 403. */
class LoiQuyen extends Error {
  constructor(thongBao = 'Bạn không có quyền thực hiện thao tác này') {
    super(thongBao);
    this.name = 'LoiQuyen';
    this.status = 403;
  }
}

module.exports = { LoiNghiepVu, LoiThamSo, LoiKhongTimThay, LoiXacThuc, LoiQuyen };
