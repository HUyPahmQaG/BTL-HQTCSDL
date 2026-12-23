// Tạo ứng dụng Express (tách khỏi server.js để test gọi được mà không mở cổng cố định).
const express = require('express');
const cors = require('cors');
const { CORS_ORIGIN } = require('./config');
const { xuLyLoi, khongTimThayDuongDan } = require('./middleware/xuLyLoi');

function taoApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(cors({ origin: CORS_ORIGIN }));
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (req, res) => res.json({ data: { trangThai: 'ok' } }));

  // Mỗi file route khai báo đường dẫn đầy đủ sau /api và tự gắn xacThuc, choPhep.
  app.use('/api', require('./routes/nhanVien'));
  app.use('/api', require('./routes/kho'));
  app.use('/api', require('./routes/khachHang'));
  // banHang gắn trước hoaDon: /hoadon/diem phải khớp trước /hoadon/:id
  app.use('/api', require('./routes/banHang'));
  app.use('/api', require('./routes/hoaDon'));
  app.use('/api', require('./routes/baoCao'));

  app.use(khongTimThayDuongDan);
  app.use(xuLyLoi);
  return app;
}

module.exports = { taoApp };
