// Mảng nhanVien: đăng nhập và quản lý nhân viên.

const { layDb, giaoDich, maKeTiep, banSao } = require('./_db');
const { LoiNghiepVu, LoiKhongTimThay } = require('../../loi');
const { bamMatKhau } = require('../../utils/bam');

const CHUC_VU = ['QuanLy', 'BanHang', 'Kho'];
const TRAN_LUONG = 50000000;

function kiemTraChucVu(ChucVu) {
  if (!CHUC_VU.includes(ChucVu)) {
    throw new LoiNghiepVu('Chức vụ phải là QuanLy, BanHang hoặc Kho');
  }
}

function kiemTraLuong(Luong) {
  if (!Number.isInteger(Luong) || Luong <= 0) {
    throw new LoiNghiepVu('Lương phải là số nguyên lớn hơn 0');
  }
}

function congKhai(nv) {
  return { MaNV: nv.MaNV, HoTen: nv.HoTen, ChucVu: nv.ChucVu, TenDangNhap: nv.TenDangNhap };
}

// sp_DangNhap
/** Không có ctx. Trả { MaNV, HoTen, ChucVu } nếu đúng, null nếu sai. */
async function dangNhap(TenDangNhap, MatKhau) {
  const db = layDb();
  const bam = bamMatKhau(MatKhau);
  const nv = db.NhanVien.find((x) => x.TenDangNhap === TenDangNhap && x.MatKhau === bam);
  if (!nv) return null;
  return { MaNV: nv.MaNV, HoTen: nv.HoTen, ChucVu: nv.ChucVu };
}

// vw_NhanVienCongKhai
async function layDanhSachNhanVien(ctx) {
  return layDb().NhanVien.map(congKhai);
}

// chưa có đối tượng CSDL (*): SELECT MaNV, Luong FROM NhanVien
async function layBangLuong(ctx) {
  return layDb().NhanVien.map((nv) => ({ MaNV: nv.MaNV, Luong: nv.Luong }));
}

// chưa có đối tượng CSDL (*): INSERT NhanVien (kèm tài khoản)
async function themNhanVien(ctx, { HoTen, ChucVu, Luong, TenDangNhap, MatKhau }) {
  return giaoDich(async (db) => {
    kiemTraChucVu(ChucVu);
    kiemTraLuong(Luong);
    if (!/^[A-Za-z0-9_.]{3,30}$/.test(TenDangNhap)) {
      throw new LoiNghiepVu('Tên đăng nhập dài 3 đến 30 ký tự, chỉ gồm chữ không dấu, số, dấu chấm hoặc gạch dưới');
    }
    if (String(MatKhau).length < 6) {
      throw new LoiNghiepVu('Mật khẩu phải có ít nhất 6 ký tự');
    }
    if (db.NhanVien.some((x) => x.TenDangNhap.toLowerCase() === TenDangNhap.toLowerCase())) {
      throw new LoiNghiepVu(`Tên đăng nhập "${TenDangNhap}" đã tồn tại`);
    }
    const nv = {
      MaNV: maKeTiep(db, 'NhanVien'),
      HoTen,
      ChucVu,
      Luong,
      TenDangNhap,
      MatKhau: bamMatKhau(MatKhau),
    };
    db.NhanVien.push(nv);
    return congKhai(nv);
  });
}

// chưa có đối tượng CSDL (*): UPDATE NhanVien SET HoTen, ChucVu, Luong
async function suaNhanVien(ctx, MaNV, { HoTen, ChucVu, Luong }) {
  return giaoDich(async (db) => {
    const nv = db.NhanVien.find((x) => x.MaNV === MaNV);
    if (!nv) throw new LoiKhongTimThay('Không tìm thấy nhân viên');
    kiemTraChucVu(ChucVu);
    kiemTraLuong(Luong);
    nv.HoTen = HoTen;
    nv.ChucVu = ChucVu;
    nv.Luong = Luong;
    return congKhai(nv);
  });
}

// sp_TangLuongTheoChucVu
/** Tăng lương mọi nhân viên có ChucVu. Một người vượt trần thì không ai được tăng. */
async function tangLuongTheoChucVu(ctx, ChucVu, PhanTram) {
  return giaoDich(async (db) => {
    kiemTraChucVu(ChucVu);
    if (!(PhanTram > 0)) throw new LoiNghiepVu('Phần trăm tăng lương phải lớn hơn 0');
    const ds = db.NhanVien.filter((x) => x.ChucVu === ChucVu);
    for (const nv of ds) {
      nv.Luong = Math.round((nv.Luong * (100 + PhanTram)) / 100);
      if (nv.Luong > TRAN_LUONG) {
        throw new LoiNghiepVu(
          `Không thể tăng lương: lương của ${nv.HoTen} sẽ vượt 50.000.000 đ. Không nhân viên nào được tăng.`,
        );
      }
    }
    return { SoNguoiDuocTang: ds.length };
  });
}

// DELETE NhanVien, trg_ChanXoaNhanVien chặn khi nhân viên đã lập hóa đơn
async function xoaNhanVien(ctx, MaNV) {
  return giaoDich(async (db) => {
    const viTri = db.NhanVien.findIndex((x) => x.MaNV === MaNV);
    if (viTri < 0) throw new LoiKhongTimThay('Không tìm thấy nhân viên');
    if (MaNV === ctx.MaNV) throw new LoiNghiepVu('Không thể xóa tài khoản đang đăng nhập');
    if (db.HoaDon.some((hd) => hd.MaNV === MaNV)) {
      throw new LoiNghiepVu('Không thể xóa nhân viên đã lập hóa đơn');
    }
    db.NhanVien.splice(viTri, 1);
    return banSao({ MaNV });
  });
}

module.exports = {
  dangNhap,
  layDanhSachNhanVien,
  layBangLuong,
  themNhanVien,
  suaNhanVien,
  tangLuongTheoChucVu,
  xoaNhanVien,
};
