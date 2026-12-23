const { PORT, DATA_SOURCE } = require('./config');
const { taoApp } = require('./app');

taoApp().listen(PORT, () => {
  console.log(`Backend nhà sách chạy tại http://localhost:${PORT} (DATA_SOURCE=${DATA_SOURCE})`);
});
