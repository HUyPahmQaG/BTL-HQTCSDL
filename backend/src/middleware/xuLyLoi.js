/** Đường dẫn không tồn tại. */
function khongTimThayDuongDan(req, res) {
  res.status(404).json({ error: 'Không tìm thấy đường dẫn API' });
}

/** Đổi mọi lỗi thành JSON { error }. Lỗi có status (LoiNghiepVu, LoiThamSo...) trả đúng mã đó. */
// eslint-disable-next-line no-unused-vars
function xuLyLoi(err, req, res, next) {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Dữ liệu gửi lên không phải JSON hợp lệ' });
  }
  if (err.status && err.status >= 400 && err.status < 500 && err.name && err.name.startsWith('Loi')) {
    return res.status(err.status).json({ error: err.message });
  }
  console.error(err);
  return res.status(500).json({ error: 'Lỗi máy chủ, vui lòng thử lại sau' });
}

module.exports = { xuLyLoi, khongTimThayDuongDan };
