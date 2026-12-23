const crypto = require('crypto');

/** Băm mật khẩu SHA-256, trả chuỗi hex (giống HASHBYTES('SHA2_256', ...) trên SQL Server). */
function bamMatKhau(matKhau) {
  return crypto.createHash('sha256').update(String(matKhau), 'utf8').digest('hex');
}

module.exports = { bamMatKhau };
