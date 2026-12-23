// Chọn tầng dữ liệu theo DATA_SOURCE trong .env:
//   mock  -> repositories/mock (dữ liệu giả trong bộ nhớ)
//   mssql -> repositories/mssql (SQL Server, nhóm viết sau)
// Hai tầng phải có cùng tên hàm, cùng tham số, cùng dạng dữ liệu trả về.

const fs = require('fs');
const path = require('path');
const { DATA_SOURCE } = require('../config');

function chonNguon() {
  if (DATA_SOURCE === 'mock') return require('./mock');
  if (DATA_SOURCE === 'mssql') {
    if (!fs.existsSync(path.join(__dirname, 'mssql', 'index.js'))) {
      throw new Error('Tầng mssql chưa được viết. Xem backend/src/repositories/mssql/README.md hoặc đặt DATA_SOURCE=mock.');
    }
    return require('./mssql');
  }
  throw new Error(`DATA_SOURCE="${DATA_SOURCE}" không hợp lệ, chỉ nhận mock hoặc mssql.`);
}

module.exports = chonNguon();
