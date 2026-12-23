const { LoiQuyen, LoiXacThuc } = require('../loi');

/** Vai trò trong hệ thống, trùng giá trị cột NhanVien.ChucVu. */
const VAI_TRO = Object.freeze({ QL: 'QuanLy', BH: 'BanHang', KHO: 'Kho' });
const TAT_CA = [VAI_TRO.QL, VAI_TRO.BH, VAI_TRO.KHO];

/** Chỉ cho các vai trò được liệt kê đi tiếp. Đặt sau xacThuc. */
function choPhep(...vaiTro) {
  return (req, res, next) => {
    if (!req.ctx) return next(new LoiXacThuc('Bạn chưa đăng nhập'));
    if (!vaiTro.includes(req.ctx.VaiTro)) return next(new LoiQuyen());
    return next();
  };
}

module.exports = { choPhep, VAI_TRO, TAT_CA };
