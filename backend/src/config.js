const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });

const JWT_SECRET = process.env.JWT_SECRET || 'chi-dung-khi-phat-trien';
if (!process.env.JWT_SECRET && process.env.NODE_ENV !== 'test') {
  console.warn('[canh bao] Chưa đặt JWT_SECRET trong .env, đang dùng chuỗi mặc định chỉ để phát triển.');
}

module.exports = {
  PORT: Number(process.env.PORT) || 4000,
  JWT_SECRET,
  JWT_HET_HAN: '8h',
  DATA_SOURCE: (process.env.DATA_SOURCE || 'mock').trim().toLowerCase(),
  CORS_ORIGIN: process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(',').map((s) => s.trim()).filter(Boolean)
    : true,
};
