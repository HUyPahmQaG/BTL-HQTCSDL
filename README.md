# Quản lý nhà sách

Web nội bộ của nhà sách cho bài tập lớn môn Hệ quản trị CSDL. Có ba vai trò: Quản lý, Bán hàng và Kho.

Hiện tại backend chạy bằng **dữ liệu giả trong bộ nhớ** (`DATA_SOURCE=mock`). Sau này nhóm viết view, procedure, function, trigger trên SQL Server rồi thêm tầng `backend/src/repositories/mssql`. Route, service và frontend giữ nguyên.

| Phần | Công nghệ | Cổng |
|---|---|---|
| `backend/` | Node.js, Express 5, jsonwebtoken, dotenv, cors | 4000 |
| `frontend/` | Next.js 16 (App Router), React 19, Tailwind CSS 4, Recharts | 3000 |

## Cài đặt

Cần Node.js 20 trở lên (đã chạy thử trên Node 24).

```bash
# Backend
cd backend
npm install
cp .env.example .env        # rồi đổi JWT_SECRET thành chuỗi ngẫu nhiên dài

# Frontend
cd ../frontend
npm install
cp .env.example .env.local  # NEXT_PUBLIC_API_URL=http://localhost:4000
```

Trên Windows dùng `copy` thay cho `cp`. File `.env` và `.env.local` không được commit.

## Chạy

Mở hai cửa sổ dòng lệnh:

```bash
cd backend && npm run dev      # http://localhost:4000, tự khởi động lại khi sửa code
cd frontend && npm run dev     # http://localhost:3000
```

Bản production của frontend: `npm run build` rồi `npm start`.

Dữ liệu giả trở về ban đầu mỗi lần khởi động lại backend.

## Tài khoản demo

Mật khẩu đều là `123456`.

| Tên đăng nhập | Vai trò | Họ tên |
|---|---|---|
| `quanly` | Quản lý | Nguyễn Văn An |
| `banhang` | Bán hàng | Trần Thị Bình |
| `kho` | Kho | Lê Văn Cường |

Dữ liệu mẫu còn có `quanly2`, `banhang2`, `kho2` (cùng mật khẩu). `quanly2` và `kho2` chưa lập hóa đơn nên xóa được. `quanly2` có lương 32.000.000 đ, nên tăng lương Quản lý trên 56% sẽ vượt trần và bị chặn.

## Test

```bash
cd backend && npm test
```

57 test dùng `node:test`, chia hai file:

- `test/phanQuyen.test.js`: từng vai trò gọi từng API (được phép hoặc 403), không có token thì 401, token hết hạn, đăng nhập sai, BanHang không thấy `GiaNhap`, không API nào trả `MatKhau`, `Luong` chỉ có ở `/api/nhanvien/luong`.
- `test/nghiepVu.test.js`: bán sách thiếu hàng thì không đổi gì, lập rồi hủy hóa đơn, hủy hóa đơn hôm qua, nhập kho có dòng sai, tăng lương vượt trần, xóa thể loại còn sách, xóa nhân viên đã lập hóa đơn, SĐT trùng hoặc sai dạng, gộp khách, chuyển thể loại, báo cáo.

## Cấu trúc

```
backend/
  src/
    app.js, server.js, config.js, loi.js
    middleware/     xacThuc (JWT), choPhep(...vaiTro), xuLyLoi
    routes/         khai báo đường dẫn, kiểm tra tham số
    services/       gọi repository
    repositories/
      index.js      chọn mock hoặc mssql theo DATA_SOURCE
      mock/         dữ liệu giả, chứa quy tắc nghiệp vụ
      mssql/        README.md: danh sách hàm phải viết
    mock-data/      dữ liệu mẫu
    utils/          thời gian (giờ Việt Nam), băm mật khẩu
  test/
frontend/
  app/
    dang-nhap/      trang đăng nhập
    (noi-bo)/       các trang sau khi đăng nhập, dùng chung bố cục
  components/       ui.js (nút, bảng, hộp thoại...), KhungNoiBo, HoaDonIn, PhienDangNhap
  lib/              api.js, menu.js (trang và vai trò), dinhDang.js, phien.js, hooks.js
```

### Chia việc theo 6 mảng

Mỗi mảng có một file cùng tên trong `routes/`, `services/` và `repositories/mock/` (sau này cả `repositories/mssql/`).

| Mảng | API | Trang |
|---|---|---|
| `banHang` | `POST /api/hoadon`, `GET /api/hoadon/diem` | Bán hàng |
| `kho` | `/api/sach...`, `/api/kho/...` | Sách, Tồn kho, Nhập kho |
| `nhanVien` | `/api/auth/login`, `/api/nhanvien...` | Đăng nhập, Nhân viên |
| `hoaDon` | `GET /api/hoadon`, `/api/hoadon/:id...`, `DELETE /api/hoadon/:id` | Hóa đơn |
| `khachHang` | `/api/khachhang...` | Khách hàng |
| `baoCao` | `/api/baocao/...`, `/api/theloai...` | Báo cáo, Thể loại |

## Sau này chuyển sang SQL Server

1. Viết view, procedure, function, trigger trên SQL Server theo bảng API trong `prompt-giao-dien-backend.md`.
2. Cài thư viện kết nối, ví dụ `npm install mssql` trong `backend/`.
3. Viết `backend/src/repositories/mssql/index.js` và 6 file mảng. `repositories/mssql/README.md` liệt kê từng hàm: tham số, dữ liệu trả về, đối tượng CSDL tương ứng, lỗi phải ném. Tên hàm và dạng dữ liệu phải giống hệt tầng mock.
4. Thêm thông tin kết nối vào `backend/.env`, rồi đặt `DATA_SOURCE=mssql`.
5. Chạy `npm test` để so kết quả. Test hiện tại gọi `datLaiDuLieu()` của mock để đưa dữ liệu về ban đầu, nên khi chạy với mssql cần một cách khôi phục dữ liệu mẫu tương ứng (ví dụ script tạo lại dữ liệu trước mỗi lần chạy).

Các quy tắc nghiệp vụ (đủ tồn, giá bán lớn hơn giá nhập, trùng SĐT...) đang nằm trong `repositories/mock`. Khi chuyển sang mssql, các quy tắc này phải nằm trong procedure và trigger. Thông báo lỗi tiếng Việt từ `THROW` được đổi thành `LoiNghiepVu` để trả HTTP 400 nguyên văn.

## Quy ước API

- Thành công: `{ "data": ... }` với mã 200, hoặc 201 khi tạo mới. Lỗi: `{ "error": "thông báo tiếng Việt" }`.
- 400 sai tham số hoặc vi phạm nghiệp vụ, 401 thiếu hoặc hết hạn token, 403 sai vai trò, 404 không tìm thấy.
- Mọi API trừ đăng nhập cần header `Authorization: Bearer <token>`. JWT chứa `MaNV`, `VaiTro`, hết hạn sau 8 giờ.
- Tên trường trong JSON trùng tên cột CSDL.

## Những chỗ tài liệu chưa nói rõ và cách đã chọn

Chọn cách đơn giản nhất hợp với tài liệu. Nhóm muốn đổi thì sửa ở tầng mock và ghi lại ở đây.

**Dữ liệu và thời gian**

- `NgayLap` trả về dạng chuỗi ISO giờ UTC (ví dụ `2026-12-23T03:00:00.000Z`). Mọi phép so "ngày" (hôm nay, lọc theo ngày, báo cáo theo tháng) đều quy về giờ Việt Nam. Tham số `tungay`, `denngay` có dạng `YYYY-MM-DD`.
- Điểm của khách mẫu gồm điểm có từ trước cộng với điểm từ các hóa đơn mẫu, để có đủ khách Thường, Bạc, Vàng. Khách 1 và khách 12 (cùng tên Nguyễn Thị Lan, hai SĐT) là cặp hồ sơ trùng người.
- Dữ liệu mẫu cố định giữa các lần chạy (dùng bộ sinh số ngẫu nhiên có hạt giống), chỉ ngày tháng dịch theo hôm nay. Luôn có 3 hóa đơn hôm nay và ít nhất 1 hóa đơn hôm qua.

**Dữ liệu trả về của một số API**

| API | Trả về |
|---|---|
| `POST /api/hoadon` | `{ MaHD, TongTien, DiemCong }` |
| `GET /api/hoadon/:id` | mảng các dòng sách; dòng nào cũng kèm thông tin chung của hóa đơn (`NgayLap`, `TenNV`, `TenKH`, `SDT`, `TongTien`) |
| `GET /api/hoadon/:id/tong-tien` | `{ MaHD, TongTien }` |
| `GET /api/hoadon/diem` | `{ TongTien, Diem }` |
| `GET /api/kho/gia-tri` | `{ MaTL, GiaTri }` (`MaTL` là null khi tính toàn kho) |
| `POST /api/kho/nhap` | `{ SoDong }` |
| `PUT /api/nhanvien/tang-luong` | `{ SoNguoiDuocTang }` |
| `GET /api/baocao/khoang` | `{ ChiTiet: [{ Ngay, DoanhThu, SoHoaDon }], TongDoanhThu, TongSoHoaDon }`, chỉ liệt kê ngày có hóa đơn |
| `POST /api/khachhang/gop` | khách giữ lại kèm `SoHoaDonChuyen` |
| `POST /api/theloai/chuyen` | `{ SoSachChuyen }` |
| `GET /api/khachhang`, `GET /api/khachhang/than-thiet` | có thêm trường `Hang` (Thường, Bạc, Vàng) |

**Quy tắc thêm vào**

- `GiaNhap` được bỏ khỏi kết quả cho BanHang ở tầng service (`services/kho.js`), nên đúng với mọi nguồn dữ liệu. Trên SQL Server có thể chặn thêm bằng quyền theo cột.
- `PUT /api/nhanvien/:id` không trả `Luong`, vì lương chỉ được trả qua `GET /api/nhanvien/luong`.
- Không cho xóa tài khoản đang đăng nhập.
- Một phiếu nhập kho không được có cùng một sách ở hai dòng (giống quy tắc của hóa đơn).
- Tên đăng nhập dài 3–30 ký tự, gồm chữ không dấu, số, dấu chấm, gạch dưới. Mật khẩu ít nhất 6 ký tự. Lương phải lớn hơn 0.
- Tăng lương: `PhanTram` có thể là số thập phân, lương mới làm tròn đến đồng.
- Hủy hóa đơn trừ đúng `floor(TongTien / 10000)` điểm, tức số điểm đã cộng lúc lập.
- Gộp khách với mã không tồn tại trả 400 (không phải 404), vì tài liệu coi đó là điều kiện nghiệp vụ của `sp_GopKhachHang`.
- `sdt` khi tra cứu hóa đơn và khách là so khớp một phần (chứa chuỗi). Ở trang Bán hàng, khách chỉ được chọn khi SĐT khớp đủ 10 số.

**Giao diện**

- Token lưu trong `localStorage`. Hết hạn hoặc gặp 401 thì về trang đăng nhập.
- Ô chọn ngày được tự làm (gõ `ddmmyyyy`, tự chèn dấu `/`, có nút mở lịch của trình duyệt), vì ô ngày gốc của trình duyệt hiển thị theo ngôn ngữ máy và có thể ra dạng tháng trước ngày.
- Màn hình hẹp hơn 1024px thì menu trái thu vào nút "Menu".
- In hóa đơn dùng `window.print()`; CSS in chỉ giữ vùng hóa đơn.

## Chưa làm trong lần này

Theo tài liệu: file SQL, cài SQL Server, ORM, đăng ký tài khoản, thanh toán online, phiếu nhập (lưu lịch sử), nhà xuất bản, trang cho khách mua online..
