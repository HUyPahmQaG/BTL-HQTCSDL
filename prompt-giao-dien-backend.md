# Nhiệm vụ: dựng giao diện và backend cho web Quản lý nhà sách (chưa làm CSDL)

Bài tập lớn môn Hệ quản trị CSDL. Sản phẩm cuối là web nội bộ của nhà sách chạy trên SQL Server, phân quyền hai tầng.

Lần này chỉ làm **frontend** và **backend**. Backend chạy bằng dữ liệu giả trong bộ nhớ. Sau này nhóm sẽ viết view, procedure, function, trigger trên SQL Server rồi thay vào. Khi đó chỉ được phải viết thêm tầng repository, không phải sửa route, service hay frontend. Đây là yêu cầu quan trọng nhất về kiến trúc.

Không làm lần này: viết file SQL, cài SQL Server, cài ORM, đăng ký tài khoản, thanh toán online, phiếu nhập, nhà xuất bản, trang cho khách mua online.

## 1. Công nghệ

- `frontend/`: Next.js (App Router), JavaScript, Tailwind CSS, Recharts. Chạy cổng 3000.
- `backend/`: Node.js, Express, jsonwebtoken, dotenv, cors. JavaScript. Chạy cổng 4000.
- Dùng bản ổn định mới nhất của từng thư viện. Không thêm thư viện lớn nào khác nếu không thật sự cần.
- Chữ trên giao diện và thông báo lỗi bằng tiếng Việt có dấu. Múi giờ nghiệp vụ là Asia/Ho_Chi_Minh.

## 2. Kiến trúc backend

```
backend/src/
  routes/          khai báo đường dẫn, middleware, đọc và kiểm tra tham số
  services/        gọi repository, không biết dữ liệu đến từ đâu
  repositories/
    index.js       chọn mock hoặc mssql theo biến DATA_SOURCE trong .env
    mock/          làm lần này
    mssql/         chỉ tạo README.md, chưa viết code
  middleware/      xacThuc (JWT), choPhep(...vaiTro), xuLyLoi
  mock-data/       dữ liệu mẫu
```

- Trong routes, services, repositories chia file theo 6 mảng để 6 người trong nhóm mỗi người nhận một mảng: `banHang`, `kho` (gồm tra cứu sách), `nhanVien` (gồm đăng nhập), `hoaDon`, `khachHang`, `baoCao` (gồm thể loại).
- Mọi hàm repository là `async` và nhận `ctx = { MaNV, VaiTro }` làm tham số đầu tiên. Sau này tầng mssql dùng `VaiTro` để chọn đúng connection pool của role. Riêng hàm đăng nhập không có ctx.
- Mỗi hàm mock ứng với một đối tượng CSDL trong bảng API bên dưới. Ghi tên đối tượng đó trong một dòng comment phía trên hàm.
- Quy tắc nghiệp vụ mà sau này procedure hoặc trigger xử lý (đủ tồn, giá bán lớn hơn giá nhập, trùng SĐT...) đặt trong repository mock, không đặt trong route hay service. Route chỉ kiểm tra tham số có đủ và đúng kiểu.
- Vi phạm nghiệp vụ thì repository ném `LoiNghiepVu(thongBao)`. Middleware `xuLyLoi` đổi thành HTTP 400.
- Thao tác ghi nhiều bước phải nguyên tử: một bước lỗi thì dữ liệu giữ nguyên như trước khi gọi, giống ROLLBACK.
- Tên trường trong JSON trùng tên cột CSDL (`MaSach`, `TenSach`, `GiaBan`...) để sau này trả thẳng kết quả truy vấn.
- `repositories/mssql/README.md` liệt kê từng hàm phải viết: tham số, dữ liệu trả về, đối tượng CSDL tương ứng, lỗi có thể ném.

## 3. Mô hình dữ liệu (dữ liệu giả phải đúng cấu trúc này)

- **TheLoai**(MaTL, TenTL): TenTL không trùng
- **Sach**(MaSach, TenSach, TacGia, MaTL, GiaNhap, GiaBan, SoLuongTon): GiaNhap > 0, GiaBan > GiaNhap, SoLuongTon >= 0
- **NhanVien**(MaNV, HoTen, ChucVu, Luong, TenDangNhap, MatKhau): ChucVu là `QuanLy`, `BanHang` hoặc `Kho`; TenDangNhap không trùng; MatKhau lưu dạng băm SHA-256
- **KhachHang**(MaKH, HoTen, SDT, DiemTichLuy): SDT không trùng, DiemTichLuy >= 0
- **HoaDon**(MaHD, NgayLap, MaNV, MaKH, TongTien): MaKH được null (khách vãng lai)
- **ChiTietHoaDon**(MaHD, MaSach, SoLuong, DonGia): DonGia là giá bán tại thời điểm lập hóa đơn

Mã là số nguyên tự tăng, tiền là số nguyên (đồng).

Dữ liệu mẫu: 6 thể loại, khoảng 30 sách tên thật tiếng Việt (ít nhất 5 cuốn tồn dưới 10 và 1 cuốn hết hàng), 6 nhân viên, 12 khách (có đủ khách thường, Bạc, Vàng và một cặp hồ sơ trùng người), khoảng 60 hóa đơn trải đều 12 tháng gần nhất. Tính ngày tương đối so với hôm nay và luôn có vài hóa đơn hôm nay. TongTien phải khớp với chi tiết. Dữ liệu trở về ban đầu khi khởi động lại backend.

Tài khoản demo, mật khẩu đều là `123456`: `quanly` (QuanLy), `banhang` (BanHang), `kho` (Kho).

## 4. Quy tắc nghiệp vụ

1. **Lập hóa đơn:** cần ít nhất một dòng, mỗi SoLuong là số nguyên dương, một sách không lặp hai dòng. Giá lấy từ Sach.GiaBan ở server, không nhận giá từ client. MaNV lấy từ JWT. Trừ tồn, tính TongTien, cộng điểm nếu có khách. Một sách thiếu hàng thì hủy toàn bộ và báo rõ tên sách.
2. **Điểm:** `floor(TongTien / 10000)`. Từ 100 điểm là hạng Bạc, từ 500 điểm là hạng Vàng.
3. **Hủy hóa đơn:** chỉ QuanLy, chỉ hóa đơn lập trong ngày hôm nay. Hoàn tồn kho, trừ điểm đã cộng, xóa chi tiết và hóa đơn. Khách không đủ điểm để trừ thì báo lỗi, giữ nguyên tất cả.
4. **Nhập kho:** nhiều dòng một lần, mỗi dòng có SoLuong > 0 và GiaNhap > 0. Cộng tồn và ghi giá nhập mới. Một dòng có giá nhập mới không nhỏ hơn giá bán thì hủy cả lần nhập.
5. **Khách hàng:** SĐT đúng 10 chữ số, bắt đầu bằng 0, không trùng.
6. **Gộp khách:** chuyển mọi hóa đơn và cộng dồn điểm sang khách giữ lại, rồi xóa khách bị bỏ. Hai mã phải khác nhau và đều tồn tại.
7. **Thể loại:** còn sách thì không được xóa. Chuyển thể loại là chuyển hết sách sang thể loại mới rồi xóa thể loại cũ.
8. **Nhân viên:** đã lập hóa đơn thì không được xóa. Tăng lương theo chức vụ, PhanTram > 0; một người vượt 50.000.000 đ thì không ai được tăng.
9. **Sắp hết hàng:** SoLuongTon < 10.
10. **Dữ liệu nhạy cảm:** không API nào trả MatKhau. Luong chỉ trả cho QuanLy qua đúng API lương. GiaNhap không trả cho BanHang.

## 5. API

QL = QuanLy, BH = BanHang. Trừ đăng nhập, mọi API cần header `Authorization: Bearer <token>`.

| API | Vai trò | Dữ liệu vào và ra | Đối tượng CSDL sau này |
|---|---|---|---|
| POST /api/auth/login | Công khai | vào TenDangNhap, MatKhau; ra token và nhân viên (MaNV, HoTen, ChucVu) | sp_DangNhap |
| GET /api/sach?ten=&tacgia=&matl= | Tất cả | bỏ trống thì bỏ qua điều kiện; kèm TenTL | sp_TimKiemSach |
| GET /api/sach/con-hang | Tất cả | SoLuongTon > 0, không có GiaNhap | vw_SachConHang |
| GET /api/sach/sap-het | QL, Kho | tồn tăng dần, kèm TenTL, GiaNhap | vw_SachSapHet |
| POST /api/sach | QL | thêm sách, SoLuongTon ban đầu bằng 0 | chưa có (*) |
| PUT /api/sach/:id | QL | sửa thông tin và GiaBan, không sửa tồn và GiaNhap | chưa có (*) |
| GET /api/kho/gia-tri?matl= | QL, Kho | tổng GiaNhap × SoLuongTon; bỏ trống thì tính toàn kho | fn_GiaTriTonKho |
| POST /api/kho/nhap | QL, Kho | vào ChiTiet: [{MaSach, SoLuong, GiaNhap}] | sp_NhapKho |
| GET /api/khachhang?sdt=&ten= | QL, BH | danh sách, tìm khách | chưa có (*) |
| POST /api/khachhang | QL, BH | HoTen, SDT | sp_ThemKhachHang |
| PUT /api/khachhang/:id | QL, BH | HoTen, SDT | sp_CapNhatKhachHang |
| GET /api/khachhang/than-thiet | QL, BH | từ 100 điểm: Hang, SoHoaDon, TongChiTieu | vw_KhachHangThanThiet |
| GET /api/khachhang/:id/lich-su | QL, BH | MaHD, NgayLap, TongTien, SoDauSach | fn_LichSuMuaHang |
| POST /api/khachhang/gop | QL | MaKHGiu, MaKHBo | sp_GopKhachHang |
| POST /api/hoadon | QL, BH | vào MaKH (null được), ChiTiet: [{MaSach, SoLuong}]; ra MaHD | sp_LapHoaDon |
| GET /api/hoadon?tungay=&denngay=&sdt= | QL, BH | tính cả hai ngày đầu và cuối | sp_TraCuuHoaDon |
| GET /api/hoadon/diem?tongtien= | QL, BH | số điểm quy đổi | fn_DiemQuyDoi |
| GET /api/hoadon/:id | QL, BH | các dòng: tên NV, tên khách, tên sách, SoLuong, DonGia, ThanhTien | vw_HoaDonChiTiet |
| GET /api/hoadon/:id/tong-tien | QL, BH | tổng tiền | fn_TinhTongTienHoaDon |
| DELETE /api/hoadon/:id | QL | hủy hóa đơn | sp_HuyHoaDon |
| GET /api/baocao/doanh-thu | QL | Thang, Nam, DoanhThu, SoHoaDon | vw_DoanhThuTheoThang |
| GET /api/baocao/khoang?tungay=&denngay= | QL | doanh thu từng ngày và tổng; lỗi nếu tungay > denngay | sp_BaoCaoDoanhThuKhoang |
| GET /api/baocao/ban-chay?thang=&nam= | QL | top 10: TongSoLuong, DoanhThu | fn_SachBanChay |
| GET /api/theloai | Tất cả | MaTL, TenTL, SoDauSach | chưa có (*) |
| POST /api/theloai, PUT /api/theloai/:id | QL | TenTL | chưa có (*) |
| POST /api/theloai/chuyen | QL | MaTLCu, MaTLMoi | sp_ChuyenTheLoai |
| DELETE /api/theloai/:id | QL | | DELETE, trg_ChanXoaTheLoai |
| GET /api/nhanvien | QL | MaNV, HoTen, ChucVu, TenDangNhap (không có Luong) | vw_NhanVienCongKhai |
| GET /api/nhanvien/luong | QL | MaNV, Luong | chưa có (*) |
| POST /api/nhanvien, PUT /api/nhanvien/:id | QL | thêm kèm cấp tài khoản; sửa HoTen, ChucVu, Luong | chưa có (*) |
| PUT /api/nhanvien/tang-luong | QL | ChucVu, PhanTram; ra số người được tăng | sp_TangLuongTheoChucVu |
| DELETE /api/nhanvien/:id | QL | | DELETE, trg_ChanXoaNhanVien |

(*) Chức năng có trong yêu cầu nhưng nhóm chưa thiết kế đối tượng CSDL. Vẫn làm bằng mock và đánh dấu trong `mssql/README.md`.

- Khai báo đường dẫn cố định (`/diem`, `/than-thiet`, `/tang-luong`, `/luong`...) trước đường dẫn có `:id`.
- Thành công: 200 hoặc 201, dạng `{ "data": ... }`. Lỗi: `{ "error": "thông báo tiếng Việt" }`.
- 400 sai tham số hoặc nghiệp vụ, 401 thiếu hoặc hết hạn token, 403 sai vai trò, 404 không tìm thấy. Đăng nhập sai trả 401 với câu "Sai tên đăng nhập hoặc mật khẩu".
- JWT chứa MaNV và VaiTro, hết hạn sau 8 giờ. `JWT_SECRET` lấy từ `.env`; commit `.env.example`, không commit `.env`.

## 6. Giao diện

Bố cục chung: thanh trên có tên người dùng, vai trò, nút đăng xuất; menu trái chỉ hiện mục thuộc vai trò; nội dung bên phải. Gõ thẳng URL của trang không thuộc vai trò thì hiện trang "Bạn không có quyền truy cập".

| Trang | Vai trò | Thành phần |
|---|---|---|
| /dang-nhap | Tất cả | hai ô nhập, báo lỗi ngay dưới form |
| / | Tất cả | lời chào và lối tắt tới các chức năng của vai trò |
| /ban-hang | QL, BH | trái: tìm sách và thêm vào giỏ; phải: giỏ, tăng giảm số lượng, nhập SĐT tìm khách hoặc thêm khách mới tại chỗ, tổng tiền, điểm sẽ cộng, nút Thanh toán; xong thì hiện hóa đơn, in được |
| /hoa-don | QL, BH | lọc theo ngày và SĐT, xem chi tiết; nút Hủy chỉ hiện với QL và hóa đơn hôm nay, có bước xác nhận |
| /khach-hang | QL, BH | tìm, thêm, sửa, tab khách thân thiết có nhãn hạng, lịch sử mua; Gộp khách chỉ QL |
| /sach | Tất cả | lọc tên, tác giả, thể loại; thêm và sửa chỉ QL |
| /ton-kho | QL, Kho | sách sắp hết, giá trị tồn theo thể loại và toàn kho; chọn sách rồi chuyển sang nhập kho với sách đã điền sẵn; không có sách nào thì hiện "Tất cả sách đủ hàng" |
| /nhap-kho | QL, Kho | bảng nhiều dòng: sách, số lượng, giá nhập; thêm và xóa dòng; nút Lưu |
| /the-loai | QL | thêm, sửa, xóa, chuyển sách sang thể loại khác |
| /bao-cao | QL | biểu đồ doanh thu 12 tháng của năm đã chọn, doanh thu theo khoảng ngày, bảng sách bán chạy theo tháng |
| /nhan-vien | QL | danh sách kèm lương, thêm, sửa, xóa, tăng lương theo chức vụ |

- Phong cách: công cụ làm việc nội bộ, gọn, dễ đọc, ưu tiên bảng và form. Nền sáng, một màu nhấn xanh lá đậm, một font hỗ trợ tốt tiếng Việt (ví dụ Be Vietnam Pro). Không dùng gradient, emoji thay icon hay hiệu ứng trang trí.
- Số tiền dạng `125.000 đ`, căn phải trong bảng. Ngày dạng `dd/MM/yyyy`.
- Trang nào cũng có trạng thái đang tải, rỗng và lỗi. Lỗi nghiệp vụ hiện nguyên văn thông báo từ backend và giữ nguyên dữ liệu người dùng đang nhập.
- Nút gửi bị khóa trong lúc chờ để không lập trùng hóa đơn.
- Dùng tốt trên màn hình 1366px, không vỡ ở 768px.
- Mọi lời gọi API đi qua một file `frontend/lib/api.js`: gắn token, đọc lỗi, gặp 401 thì về trang đăng nhập (trừ chính lời gọi đăng nhập). Địa chỉ backend lấy từ `NEXT_PUBLIC_API_URL`. Frontend không chứa dữ liệu giả.
- Ẩn menu chỉ để dễ dùng. Backend vẫn phải tự kiểm tra quyền trên từng API.

## 7. Cách làm

Làm lần lượt, chạy thử xong bước nào thì commit bước đó (không push):

1. Khung backend, dữ liệu mẫu, đăng nhập, middleware phân quyền.
2. Toàn bộ API với repository mock.
3. Test tự động cho backend bằng `node:test`.
4. Khung frontend: đăng nhập, bố cục, menu, chặn trang theo vai trò.
5. Các trang theo thứ tự: bán hàng, hóa đơn, khách hàng, sách, tồn kho, nhập kho, thể loại, báo cáo, nhân viên.
6. `README.md` ở thư mục gốc: cách cài, cách chạy, tài khoản demo, cách sau này đổi `DATA_SOURCE` sang mssql.

Thư mục hiện tại đã có code thì đọc trước và không ghi đè. Gặp chỗ chưa rõ thì chọn cách đơn giản nhất hợp với tài liệu này, ghi lại trong README và làm tiếp.

## 8. Hoàn thành khi

Test backend chạy qua các tình huống sau:

- Từng vai trò gọi từng API đều cho đúng kết quả: được phép hoặc 403. Không có token thì 401.
- Bán 2 sách trong đó 1 sách thiếu hàng: trả 400, tồn kho của cả hai sách và điểm của khách không đổi.
- Lập rồi hủy một hóa đơn hôm nay: tồn kho và điểm trở về như trước. Hủy hóa đơn hôm qua: 400.
- Nhập kho 3 dòng, dòng cuối có giá nhập cao hơn giá bán: 400, hai dòng đầu cũng không được cộng.
- Tăng lương làm một người vượt trần: 400, không ai đổi lương.
- Xóa thể loại còn sách, xóa nhân viên đã lập hóa đơn, thêm SĐT trùng: đều 400.
- BanHang gọi GET /api/sach không thấy GiaNhap. Không API nào trả MatKhau.

Ngoài ra `npm run build` của frontend không lỗi, và bạn đã chạy cả hai phần rồi đi thử luồng chính của 3 tài khoản. Khi xong, báo ngắn gọn: đã làm gì, lệnh chạy, kết quả test, phần nào chưa làm hoặc chưa kiểm tra được.
