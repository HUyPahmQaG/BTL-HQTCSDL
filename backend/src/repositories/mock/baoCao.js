// Mảng baoCao: báo cáo doanh thu, sách bán chạy và quản lý thể loại.

const { layDb, giaoDich, maKeTiep, banSao } = require('./_db');
const { LoiNghiepVu, LoiKhongTimThay } = require('../../loi');
const { ngayVN, thangNamVN } = require('../../utils/thoiGian');

// vw_DoanhThuTheoThang
/** Một dòng cho mỗi tháng có hóa đơn: { Thang, Nam, DoanhThu, SoHoaDon }, sắp theo thời gian. */
async function layDoanhThuTheoThang(ctx) {
  const nhom = new Map();
  for (const hd of layDb().HoaDon) {
    const { Thang, Nam } = thangNamVN(hd.NgayLap);
    const khoa = `${Nam}-${String(Thang).padStart(2, '0')}`;
    const dong = nhom.get(khoa) || { Thang, Nam, DoanhThu: 0, SoHoaDon: 0 };
    dong.DoanhThu += hd.TongTien;
    dong.SoHoaDon += 1;
    nhom.set(khoa, dong);
  }
  return [...nhom.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([, v]) => v);
}

// sp_BaoCaoDoanhThuKhoang
/** Doanh thu từng ngày có hóa đơn trong khoảng (tính cả hai đầu) và tổng. */
async function baoCaoDoanhThuKhoang(ctx, tungay, denngay) {
  if (tungay > denngay) throw new LoiNghiepVu('Ngày bắt đầu không được sau ngày kết thúc');
  const nhom = new Map();
  for (const hd of layDb().HoaDon) {
    const Ngay = ngayVN(hd.NgayLap);
    if (Ngay < tungay || Ngay > denngay) continue;
    const dong = nhom.get(Ngay) || { Ngay, DoanhThu: 0, SoHoaDon: 0 };
    dong.DoanhThu += hd.TongTien;
    dong.SoHoaDon += 1;
    nhom.set(Ngay, dong);
  }
  const ChiTiet = [...nhom.values()].sort((a, b) => a.Ngay.localeCompare(b.Ngay));
  return {
    ChiTiet,
    TongDoanhThu: ChiTiet.reduce((t, d) => t + d.DoanhThu, 0),
    TongSoHoaDon: ChiTiet.reduce((t, d) => t + d.SoHoaDon, 0),
  };
}

// fn_SachBanChay
/** Top 10 sách theo tổng số lượng bán trong tháng: { MaSach, TenSach, TacGia, TongSoLuong, DoanhThu }. */
async function laySachBanChay(ctx, thang, nam) {
  if (thang < 1 || thang > 12) throw new LoiNghiepVu('Tháng phải từ 1 đến 12');
  const db = layDb();
  const maHD = new Set(
    db.HoaDon
      .filter((hd) => {
        const t = thangNamVN(hd.NgayLap);
        return t.Thang === thang && t.Nam === nam;
      })
      .map((hd) => hd.MaHD),
  );
  const nhom = new Map();
  for (const ct of db.ChiTietHoaDon) {
    if (!maHD.has(ct.MaHD)) continue;
    const dong = nhom.get(ct.MaSach) || { MaSach: ct.MaSach, TongSoLuong: 0, DoanhThu: 0 };
    dong.TongSoLuong += ct.SoLuong;
    dong.DoanhThu += ct.SoLuong * ct.DonGia;
    nhom.set(ct.MaSach, dong);
  }
  return [...nhom.values()]
    .sort((a, b) => b.TongSoLuong - a.TongSoLuong || b.DoanhThu - a.DoanhThu || a.MaSach - b.MaSach)
    .slice(0, 10)
    .map((d) => {
      const sach = db.Sach.find((s) => s.MaSach === d.MaSach);
      return {
        MaSach: d.MaSach,
        TenSach: sach ? sach.TenSach : null,
        TacGia: sach ? sach.TacGia : null,
        TongSoLuong: d.TongSoLuong,
        DoanhThu: d.DoanhThu,
      };
    });
}

function kiemTraTenTheLoai(db, TenTL, boQuaMaTL = null) {
  const trung = db.TheLoai.find(
    (t) => t.TenTL.toLocaleLowerCase('vi') === TenTL.toLocaleLowerCase('vi') && t.MaTL !== boQuaMaTL,
  );
  if (trung) throw new LoiNghiepVu(`Thể loại "${TenTL}" đã tồn tại`);
}

// chưa có đối tượng CSDL (*): SELECT TheLoai kèm số đầu sách
async function layDanhSachTheLoai(ctx) {
  const db = layDb();
  return db.TheLoai.map((t) => ({
    MaTL: t.MaTL,
    TenTL: t.TenTL,
    SoDauSach: db.Sach.filter((s) => s.MaTL === t.MaTL).length,
  }));
}

// chưa có đối tượng CSDL (*): INSERT TheLoai
async function themTheLoai(ctx, TenTL) {
  return giaoDich(async (db) => {
    kiemTraTenTheLoai(db, TenTL);
    const tl = { MaTL: maKeTiep(db, 'TheLoai'), TenTL };
    db.TheLoai.push(tl);
    return { ...tl, SoDauSach: 0 };
  });
}

// chưa có đối tượng CSDL (*): UPDATE TheLoai SET TenTL
async function suaTheLoai(ctx, MaTL, TenTL) {
  return giaoDich(async (db) => {
    const tl = db.TheLoai.find((t) => t.MaTL === MaTL);
    if (!tl) throw new LoiKhongTimThay('Không tìm thấy thể loại');
    kiemTraTenTheLoai(db, TenTL, MaTL);
    tl.TenTL = TenTL;
    return { ...tl, SoDauSach: db.Sach.filter((s) => s.MaTL === MaTL).length };
  });
}

// sp_ChuyenTheLoai
/** Chuyển hết sách của thể loại cũ sang thể loại mới rồi xóa thể loại cũ. */
async function chuyenTheLoai(ctx, MaTLCu, MaTLMoi) {
  return giaoDich(async (db) => {
    if (MaTLCu === MaTLMoi) throw new LoiNghiepVu('Thể loại cũ và thể loại mới phải khác nhau');
    const cu = db.TheLoai.find((t) => t.MaTL === MaTLCu);
    const moi = db.TheLoai.find((t) => t.MaTL === MaTLMoi);
    if (!cu) throw new LoiNghiepVu(`Không tồn tại thể loại mã ${MaTLCu}`);
    if (!moi) throw new LoiNghiepVu(`Không tồn tại thể loại mã ${MaTLMoi}`);
    let SoSachChuyen = 0;
    db.Sach.forEach((s) => {
      if (s.MaTL === MaTLCu) {
        s.MaTL = MaTLMoi;
        SoSachChuyen += 1;
      }
    });
    db.TheLoai = db.TheLoai.filter((t) => t.MaTL !== MaTLCu);
    return banSao({ SoSachChuyen });
  });
}

// DELETE TheLoai, trg_ChanXoaTheLoai chặn khi thể loại còn sách
async function xoaTheLoai(ctx, MaTL) {
  return giaoDich(async (db) => {
    const tl = db.TheLoai.find((t) => t.MaTL === MaTL);
    if (!tl) throw new LoiKhongTimThay('Không tìm thấy thể loại');
    const soSach = db.Sach.filter((s) => s.MaTL === MaTL).length;
    if (soSach > 0) {
      throw new LoiNghiepVu(`Không thể xóa thể loại "${tl.TenTL}" vì còn ${soSach} đầu sách. Hãy chuyển sách sang thể loại khác trước.`);
    }
    db.TheLoai = db.TheLoai.filter((t) => t.MaTL !== MaTL);
    return banSao({ MaTL });
  });
}

module.exports = {
  layDoanhThuTheoThang,
  baoCaoDoanhThuKhoang,
  laySachBanChay,
  layDanhSachTheLoai,
  themTheLoai,
  suaTheLoai,
  chuyenTheLoai,
  xoaTheLoai,
};
