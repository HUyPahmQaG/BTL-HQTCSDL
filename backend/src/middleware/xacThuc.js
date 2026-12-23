const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config');
const { LoiXacThuc } = require('../loi');

/**
 * Đọc header "Authorization: Bearer <token>", kiểm tra JWT
 * và gắn req.ctx = { MaNV, VaiTro } cho các tầng sau dùng.
 */
function xacThuc(req, res, next) {
  const header = req.get('Authorization') || '';
  const [kieu, token] = header.split(' ');
  if (kieu !== 'Bearer' || !token) {
    return next(new LoiXacThuc('Bạn chưa đăng nhập'));
  }
  try {
    const { MaNV, VaiTro } = jwt.verify(token, JWT_SECRET);
    req.ctx = { MaNV, VaiTro };
    return next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return next(new LoiXacThuc('Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại'));
    }
    return next(new LoiXacThuc('Phiên đăng nhập không hợp lệ, vui lòng đăng nhập lại'));
  }
}

module.exports = xacThuc;
