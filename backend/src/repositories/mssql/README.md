# Tầng repository SQL Server (chưa viết)

Thư mục này sẽ chứa code gọi SQL Server thay cho `repositories/mock`. Khi viết xong, đặt `DATA_SOURCE=mssql` trong `backend/.env`. Route, service và frontend giữ nguyên.

## Quy ước chung

- Tạo `index.js` export đúng 6 mảng, giống `repositories/mock/index.js`:
  ```js
  module.exports = {
    banHang: require('./banHang'),
    kho: require('./kho'),
    nhanVien: require('./nhanVien'),
    hoaDon: require('./hoaDon'),
    khachHang: require('./khachHang'),
    baoCao: require('./baoCao'),
  };
  ```
  `repositories/index.js` chỉ nạp `mssql` khi có file `index.js` này.
- Mỗi hàm là `async` và nhận `ctx = { MaNV, VaiTro }` làm tham số đầu tiên (trừ `dangNhap`). Dùng `ctx.VaiTro` để chọn connection pool đăng nhập bằng login SQL của role đó (`QuanLy`, `BanHang`, `Kho`). Hàm `dangNhap` dùng một pool riêng chỉ có quyền EXEC `sp_DangNhap`.
- Tên trường trả về trùng tên cột CSDL. Thường chỉ cần `return result.recordset`.
- Vi phạm nghiệp vụ: procedure/trigger `THROW 50001, N'thông báo tiếng Việt', 1`. Repository bắt lỗi có `number >= 50000` và ném `new LoiNghiepVu(err.message)` (từ `src/loi.js`). Các lỗi khác ném nguyên để `xuLyLoi` trả 500.
- Ràng buộc UNIQUE/CHECK của SQL Server (lỗi 2627, 2601, 547) cũng nên đổi thành `LoiNghiepVu` với câu dễ hiểu.
- Hàm đọc: không tìm thấy thì trả `null` hoặc `[]` như ghi trong bảng; service tự đổi thành 404. Hàm ghi: không tìm thấy thì ném `LoiKhongTimThay`.
- Ngày: tham số `tungay`, `denngay` là chuỗi `'YYYY-MM-DD'` theo giờ Việt Nam, tính cả hai đầu. `NgayLap` nên lưu bằng giờ Việt Nam (`DATETIME2`, giá trị `SYSDATETIMEOFFSET() AT TIME ZONE 'SE Asia Standard Time'`) hoặc `DATETIMEOFFSET`. Khi trả về, JSON phải là chuỗi ISO có múi giờ để frontend hiển thị đúng (mock đang trả ISO giờ UTC, ví dụ `2026-12-23T03:00:00.000Z`).
- Thao tác ghi nhiều bước phải nằm trong `BEGIN TRAN ... COMMIT`, lỗi thì `ROLLBACK` (làm trong procedure).
- Tham số danh sách (`ChiTiet` của lập hóa đơn, nhập kho): dùng table-valued parameter (`sql.Table`) hoặc chuỗi JSON đọc bằng `OPENJSON` trong procedure.
- Đánh dấu (*): yêu cầu có chức năng nhưng nhóm chưa thiết kế đối tượng CSDL. Có thể viết câu lệnh trực tiếp hoặc tạo thêm procedure.

## banHang

| Hàm | Tham số | Trả về | Đối tượng CSDL | Lỗi có thể ném |
|---|---|---|---|---|
| `lapHoaDon(ctx, { MaKH, ChiTiet })` | `MaKH` số hoặc `null`; `ChiTiet: [{ MaSach, SoLuong }]`. `MaNV` lấy từ `ctx.MaNV` | `{ MaHD, TongTien, DiemCong }` | `sp_LapHoaDon` | LoiNghiepVu: không có dòng, khách không tồn tại, sách không tồn tại, sách lặp, số lượng không dương, "Sách X không đủ hàng" |
| `tinhDiemQuyDoi(ctx, TongTien)` | số nguyên | số điểm (số) | `fn_DiemQuyDoi` | LoiNghiepVu: tổng tiền âm |

## kho

| Hàm | Tham số | Trả về | Đối tượng CSDL | Lỗi có thể ném |
|---|---|---|---|---|
| `timKiemSach(ctx, { ten, tacgia, matl })` | `null` nghĩa là bỏ qua điều kiện | `[{ MaSach, TenSach, TacGia, MaTL, TenTL, GiaNhap, GiaBan, SoLuongTon }]` (service ẩn `GiaNhap` với BanHang) | `sp_TimKiemSach` | |
| `laySachConHang(ctx)` | | như trên, không có `GiaNhap`, chỉ `SoLuongTon > 0` | `vw_SachConHang` | |
| `laySachSapHet(ctx)` | | như `timKiemSach`, `SoLuongTon < 10`, tồn tăng dần | `vw_SachSapHet` | |
| `themSach(ctx, { TenSach, TacGia, MaTL, GiaNhap, GiaBan })` | | sách vừa thêm (kèm `TenTL`), `SoLuongTon = 0` | (*) INSERT Sach | LoiNghiepVu: thể loại không tồn tại, giá nhập <= 0, giá bán <= giá nhập |
| `suaSach(ctx, MaSach, { TenSach, TacGia, MaTL, GiaBan })` | không sửa tồn và giá nhập | sách sau khi sửa | (*) UPDATE Sach | LoiKhongTimThay; LoiNghiepVu: thể loại không tồn tại, giá bán <= giá nhập |
| `tinhGiaTriTonKho(ctx, MaTL)` | `MaTL` số hoặc `null` (toàn kho) | số: tổng `GiaNhap × SoLuongTon` | `fn_GiaTriTonKho` | |
| `nhapKho(ctx, ChiTiet)` | `[{ MaSach, SoLuong, GiaNhap }]` | `{ SoDong }` | `sp_NhapKho` | LoiNghiepVu: sách không tồn tại, sách lặp, số lượng hoặc giá nhập <= 0, giá nhập >= giá bán (hủy cả lần nhập) |

## nhanVien

| Hàm | Tham số | Trả về | Đối tượng CSDL | Lỗi có thể ném |
|---|---|---|---|---|
| `dangNhap(TenDangNhap, MatKhau)` | **không có ctx**; mật khẩu dạng chữ thường, procedure so với `HASHBYTES('SHA2_256', ...)` | `{ MaNV, HoTen, ChucVu }` hoặc `null` khi sai | `sp_DangNhap` | |
| `layDanhSachNhanVien(ctx)` | | `[{ MaNV, HoTen, ChucVu, TenDangNhap }]` (không có Luong, MatKhau) | `vw_NhanVienCongKhai` | |
| `layBangLuong(ctx)` | | `[{ MaNV, Luong }]` | (*) SELECT MaNV, Luong | |
| `themNhanVien(ctx, { HoTen, ChucVu, Luong, TenDangNhap, MatKhau })` | băm SHA-256 trước khi lưu | `{ MaNV, HoTen, ChucVu, TenDangNhap }` | (*) INSERT NhanVien | LoiNghiepVu: chức vụ sai, lương <= 0, tên đăng nhập sai dạng hoặc trùng, mật khẩu < 6 ký tự |
| `suaNhanVien(ctx, MaNV, { HoTen, ChucVu, Luong })` | | `{ MaNV, HoTen, ChucVu, TenDangNhap }` (không trả Luong) | (*) UPDATE NhanVien | LoiKhongTimThay; LoiNghiepVu: chức vụ sai, lương <= 0 |
| `tangLuongTheoChucVu(ctx, ChucVu, PhanTram)` | `PhanTram > 0`, có thể thập phân | `{ SoNguoiDuocTang }` | `sp_TangLuongTheoChucVu` | LoiNghiepVu: phần trăm <= 0, một người vượt 50.000.000 đ (không ai được tăng) |
| `xoaNhanVien(ctx, MaNV)` | | `{ MaNV }` | DELETE NhanVien, `trg_ChanXoaNhanVien` | LoiKhongTimThay; LoiNghiepVu: đã lập hóa đơn, tự xóa chính mình |

## hoaDon

| Hàm | Tham số | Trả về | Đối tượng CSDL | Lỗi có thể ném |
|---|---|---|---|---|
| `traCuuHoaDon(ctx, { tungay, denngay, sdt })` | `null` là bỏ qua; ngày tính cả hai đầu | `[{ MaHD, NgayLap, MaNV, TenNV, MaKH, TenKH, SDT, TongTien }]`, mới nhất trước | `sp_TraCuuHoaDon` | |
| `layChiTietHoaDon(ctx, MaHD)` | | `[{ MaHD, NgayLap, MaNV, TenNV, MaKH, TenKH, SDT, MaSach, TenSach, SoLuong, DonGia, ThanhTien, TongTien }]`; `[]` nếu không có hóa đơn | `vw_HoaDonChiTiet` | |
| `tinhTongTienHoaDon(ctx, MaHD)` | | số, hoặc `null` nếu không có hóa đơn | `fn_TinhTongTienHoaDon` | |
| `huyHoaDon(ctx, MaHD)` | | `{ MaHD }` | `sp_HuyHoaDon` | LoiKhongTimThay; LoiNghiepVu: không phải hóa đơn hôm nay, khách không đủ điểm để trừ |

## khachHang

| Hàm | Tham số | Trả về | Đối tượng CSDL | Lỗi có thể ném |
|---|---|---|---|---|
| `layDanhSachKhachHang(ctx, { sdt, ten })` | `null` là bỏ qua; so khớp chứa chuỗi | `[{ MaKH, HoTen, SDT, DiemTichLuy, Hang }]` | (*) SELECT KhachHang | |
| `themKhachHang(ctx, { HoTen, SDT })` | | khách vừa thêm (`DiemTichLuy = 0`, kèm `Hang`) | `sp_ThemKhachHang` | LoiNghiepVu: SĐT sai dạng (10 số, bắt đầu 0), SĐT trùng |
| `capNhatKhachHang(ctx, MaKH, { HoTen, SDT })` | | khách sau khi sửa | `sp_CapNhatKhachHang` | LoiKhongTimThay; LoiNghiepVu: SĐT sai dạng, trùng |
| `layKhachThanThiet(ctx)` | | `[{ MaKH, HoTen, SDT, DiemTichLuy, Hang, SoHoaDon, TongChiTieu }]`, điểm >= 100, điểm giảm dần | `vw_KhachHangThanThiet` | |
| `layLichSuMuaHang(ctx, MaKH)` | | `[{ MaHD, NgayLap, TongTien, SoDauSach }]`; `null` nếu không có khách | `fn_LichSuMuaHang` | |
| `gopKhachHang(ctx, MaKHGiu, MaKHBo)` | | khách giữ lại kèm `SoHoaDonChuyen` | `sp_GopKhachHang` | LoiNghiepVu: hai mã trùng nhau, mã không tồn tại |

`Hang`: `Vàng` từ 500 điểm, `Bạc` từ 100 điểm, còn lại `Thường`.

## baoCao (gồm thể loại)

| Hàm | Tham số | Trả về | Đối tượng CSDL | Lỗi có thể ném |
|---|---|---|---|---|
| `layDoanhThuTheoThang(ctx)` | | `[{ Thang, Nam, DoanhThu, SoHoaDon }]`, chỉ tháng có hóa đơn | `vw_DoanhThuTheoThang` | |
| `baoCaoDoanhThuKhoang(ctx, tungay, denngay)` | chuỗi `'YYYY-MM-DD'` | `{ ChiTiet: [{ Ngay, DoanhThu, SoHoaDon }], TongDoanhThu, TongSoHoaDon }` | `sp_BaoCaoDoanhThuKhoang` (hai result set: từng ngày và tổng) | LoiNghiepVu: tungay > denngay |
| `laySachBanChay(ctx, thang, nam)` | | top 10 `[{ MaSach, TenSach, TacGia, TongSoLuong, DoanhThu }]` | `fn_SachBanChay` | LoiNghiepVu: tháng ngoài 1–12 |
| `layDanhSachTheLoai(ctx)` | | `[{ MaTL, TenTL, SoDauSach }]` | (*) SELECT TheLoai | |
| `themTheLoai(ctx, TenTL)` | | `{ MaTL, TenTL, SoDauSach }` | (*) INSERT TheLoai | LoiNghiepVu: tên trùng |
| `suaTheLoai(ctx, MaTL, TenTL)` | | `{ MaTL, TenTL, SoDauSach }` | (*) UPDATE TheLoai | LoiKhongTimThay; LoiNghiepVu: tên trùng |
| `chuyenTheLoai(ctx, MaTLCu, MaTLMoi)` | | `{ SoSachChuyen }` | `sp_ChuyenTheLoai` | LoiNghiepVu: hai mã trùng nhau, mã không tồn tại |
| `xoaTheLoai(ctx, MaTL)` | | `{ MaTL }` | DELETE TheLoai, `trg_ChanXoaTheLoai` | LoiKhongTimThay; LoiNghiepVu: thể loại còn sách |

## Gợi ý cấu trúc

```
mssql/
  index.js
  ketNoi.js      tạo 4 pool: dangNhap, QuanLy, BanHang, Kho; hàm layPool(ctx)
  chuyenLoi.js   đổi lỗi SQL Server thành LoiNghiepVu
  banHang.js, kho.js, nhanVien.js, hoaDon.js, khachHang.js, baoCao.js
```

Thư viện gợi ý: `mssql` (cài khi bắt đầu viết tầng này). Thông tin kết nối đặt trong `.env`, ví dụ `MSSQL_SERVER`, `MSSQL_DATABASE`, `MSSQL_USER_QUANLY`, `MSSQL_PASSWORD_QUANLY`...
