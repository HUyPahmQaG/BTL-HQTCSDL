'use client';

// Thành phần giao diện dùng chung: nút, ô nhập, thẻ, bảng, hộp thoại, trạng thái tải/rỗng/lỗi.

import { useEffect, useRef, useState } from 'react';
import { chuoiNgay } from '@/lib/dinhDang';

const ghep = (...lop) => lop.filter(Boolean).join(' ');

const KIEU_NUT = {
  chinh: 'bg-brand-700 text-white hover:bg-brand-800 border border-brand-700',
  phu: 'bg-white text-zinc-800 hover:bg-zinc-50 border border-zinc-300',
  nguyHiem: 'bg-red-700 text-white hover:bg-red-800 border border-red-700',
  nhat: 'bg-transparent text-brand-700 hover:bg-brand-50 border border-transparent',
  nhatDo: 'bg-transparent text-red-700 hover:bg-red-50 border border-transparent',
};

const CO_NUT = {
  nho: 'h-8 px-2.5 text-sm',
  vua: 'h-9 px-4 text-sm',
};

export function Nut({ kieu = 'chinh', co = 'vua', dangXuLy = false, disabled, className, children, type = 'button', ...props }) {
  return (
    <button
      type={type}
      disabled={disabled || dangXuLy}
      className={ghep(
        'inline-flex items-center justify-center gap-2 rounded-md font-medium whitespace-nowrap transition-colors',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600',
        'disabled:cursor-not-allowed disabled:opacity-50',
        KIEU_NUT[kieu],
        CO_NUT[co],
        className,
      )}
      {...props}
    >
      {dangXuLy && <VongXoay />}
      {children}
    </button>
  );
}

export function VongXoay({ className }) {
  return (
    <span
      aria-hidden="true"
      className={ghep('inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-r-transparent', className)}
    />
  );
}

const LOP_O_NHAP =
  'h-9 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-900 placeholder:text-zinc-400 ' +
  'outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20 disabled:bg-zinc-100 disabled:text-zinc-500';

/** Truyền độ rộng riêng (w-28, w-auto...) thì bỏ w-full mặc định để hai lớp không đè nhau. */
function lopONhap(className) {
  const coDoRong = className && /(^|\s)w-/.test(className);
  return ghep(coDoRong ? LOP_O_NHAP.replace('w-full ', '') : LOP_O_NHAP, className);
}

export function ONhap({ className, ...props }) {
  return <input className={lopONhap(className)} {...props} />;
}

/** Ô nhập số nguyên không âm (tiền, số lượng): chỉ giữ chữ số. onChange nhận chuỗi. */
export function OSo({ value, onChange, className, ...props }) {
  return (
    <ONhap
      inputMode="numeric"
      value={value}
      onChange={(e) => onChange(e.target.value.replace(/[^\d]/g, ''))}
      className={ghep('so', className)}
      {...props}
    />
  );
}

export function OChon({ className, children, ...props }) {
  return (
    <select className={ghep(lopONhap(className), 'pr-8')} {...props}>
      {children}
    </select>
  );
}

/** Định dạng ô ngày khi gõ: chỉ giữ số, tự chèn dấu "/" thành dd/mm/yyyy. */
function dinhDangKhiGo(chu) {
  const so = chu.replace(/\D/g, '').slice(0, 8);
  if (so.length <= 2) return so;
  if (so.length <= 4) return `${so.slice(0, 2)}/${so.slice(2)}`;
  return `${so.slice(0, 2)}/${so.slice(2, 4)}/${so.slice(4)}`;
}

/** "dd/mm/yyyy" hợp lệ -> "YYYY-MM-DD", sai -> null */
function docNgay(chu) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(chu);
  if (!m) return null;
  const iso = `${m[3]}-${m[2]}-${m[1]}`;
  const d = new Date(`${iso}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === iso ? iso : null;
}

/**
 * Ô ngày hiển thị dd/mm/yyyy dù trình duyệt dùng ngôn ngữ nào.
 * value và onChange dùng chuỗi "YYYY-MM-DD" (giống tham số API). Nút "Lịch" mở bộ chọn ngày của trình duyệt.
 */
export function ONgay({ value, onChange, className, ...props }) {
  const [chu, setChu] = useState(chuoiNgay(value));
  const lich = useRef(null);

  useEffect(() => {
    setChu(chuoiNgay(value));
  }, [value]);

  return (
    <div className={ghep('relative', className)}>
      <ONhap
        inputMode="numeric"
        placeholder="dd/mm/yyyy"
        maxLength={10}
        value={chu}
        onChange={(e) => {
          const moi = dinhDangKhiGo(e.target.value);
          setChu(moi);
          const iso = docNgay(moi);
          if (iso) onChange(iso);
          else if (moi === '') onChange('');
        }}
        onBlur={() => setChu(chuoiNgay(value))}
        className="pr-12 tabular-nums"
        {...props}
      />
      <button
        type="button"
        tabIndex={-1}
        className="absolute inset-y-1 right-1 rounded px-1.5 text-xs text-zinc-500 hover:bg-zinc-100"
        onClick={() => {
          try {
            lich.current?.showPicker();
          } catch {
            lich.current?.focus();
          }
        }}
        aria-label="Mở lịch"
      >
        Lịch
      </button>
      <input
        ref={lich}
        type="date"
        tabIndex={-1}
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 h-px w-px opacity-0"
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

/** Ô nhập kèm nhãn. children là một ONhap/OChon. */
export function TruongNhap({ nhan, goiY, loi, className, children }) {
  return (
    <label className={ghep('flex flex-col gap-1', className)}>
      {nhan && <span className="text-sm font-medium text-zinc-700">{nhan}</span>}
      {children}
      {goiY && !loi && <span className="text-xs text-zinc-500">{goiY}</span>}
      {loi && <span className="text-xs text-red-700">{loi}</span>}
    </label>
  );
}

export function The({ tieuDe, moTa, hanhDong, className, children, khongDem = false }) {
  return (
    <section className={ghep('rounded-lg border border-zinc-200 bg-white', className)}>
      {(tieuDe || hanhDong) && (
        <header className="flex flex-wrap items-start justify-between gap-3 border-b border-zinc-200 px-4 py-3">
          <div>
            {tieuDe && <h2 className="text-base font-semibold text-zinc-900">{tieuDe}</h2>}
            {moTa && <p className="mt-0.5 text-sm text-zinc-500">{moTa}</p>}
          </div>
          {hanhDong && <div className="flex flex-wrap items-center gap-2">{hanhDong}</div>}
        </header>
      )}
      <div className={khongDem ? '' : 'p-4'}>{children}</div>
    </section>
  );
}

export function TieuDeTrang({ tieuDe, moTa, hanhDong }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-xl font-semibold text-zinc-900">{tieuDe}</h1>
        {moTa && <p className="mt-1 text-sm text-zinc-500">{moTa}</p>}
      </div>
      {hanhDong && <div className="flex flex-wrap items-center gap-2">{hanhDong}</div>}
    </div>
  );
}

/** Khung bảng: cuộn ngang khi màn hình hẹp. */
export function Bang({ children, className }) {
  return (
    <div className={ghep('overflow-x-auto', className)}>
      <table className="w-full border-collapse text-sm">{children}</table>
    </div>
  );
}

export function Th({ so, className, children, ...props }) {
  return (
    <th
      className={ghep(
        'border-b border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-semibold text-zinc-600 whitespace-nowrap',
        so ? 'text-right' : 'text-left',
        className,
      )}
      {...props}
    >
      {children}
    </th>
  );
}

export function Td({ so, className, children, ...props }) {
  return (
    <td className={ghep('border-b border-zinc-100 px-3 py-2 align-middle', so && 'so', className)} {...props}>
      {children}
    </td>
  );
}

const TONE_NHAN = {
  xam: 'bg-zinc-100 text-zinc-700 border-zinc-200',
  xanh: 'bg-brand-50 text-brand-800 border-brand-200',
  vang: 'bg-amber-50 text-amber-800 border-amber-300',
  bac: 'bg-slate-100 text-slate-700 border-slate-300',
  do: 'bg-red-50 text-red-700 border-red-200',
};

export function Nhan({ tone = 'xam', children }) {
  return (
    <span className={ghep('inline-flex items-center rounded border px-1.5 py-0.5 text-xs font-medium whitespace-nowrap', TONE_NHAN[tone])}>
      {children}
    </span>
  );
}

export function NhanHang({ hang }) {
  if (hang === 'Vàng') return <Nhan tone="vang">Vàng</Nhan>;
  if (hang === 'Bạc') return <Nhan tone="bac">Bạc</Nhan>;
  return <Nhan tone="xam">Thường</Nhan>;
}

const TONE_THONG_BAO = {
  loi: 'border-red-200 bg-red-50 text-red-800',
  thanhCong: 'border-brand-200 bg-brand-50 text-brand-800',
  thongTin: 'border-zinc-200 bg-zinc-50 text-zinc-700',
  canhBao: 'border-amber-200 bg-amber-50 text-amber-900',
};

export function ThongBao({ tone = 'thongTin', children, onDong, className }) {
  if (!children) return null;
  return (
    <div
      role={tone === 'loi' ? 'alert' : 'status'}
      className={ghep('flex items-start justify-between gap-3 rounded-md border px-3 py-2 text-sm', TONE_THONG_BAO[tone], className)}
    >
      <div className="min-w-0">{children}</div>
      {onDong && (
        <button type="button" onClick={onDong} className="shrink-0 text-xs font-medium underline-offset-2 hover:underline">
          Đóng
        </button>
      )}
    </div>
  );
}

export function DangTai({ chu = 'Đang tải dữ liệu...' }) {
  return (
    <div className="flex items-center justify-center gap-2 py-10 text-sm text-zinc-500" role="status">
      <VongXoay />
      {chu}
    </div>
  );
}

export function Rong({ children = 'Không có dữ liệu' }) {
  return <div className="py-10 text-center text-sm text-zinc-500">{children}</div>;
}

export function BaoLoi({ loi, onThuLai }) {
  return (
    <div className="flex flex-col items-center gap-3 py-8 text-center">
      <p className="text-sm text-red-700">{loi}</p>
      {onThuLai && (
        <Nut kieu="phu" co="nho" onClick={onThuLai}>
          Thử lại
        </Nut>
      )}
    </div>
  );
}

/** Gói ba trạng thái tải / lỗi / rỗng cho một vùng dữ liệu. */
export function VungDuLieu({ dangTai, loi, onThuLai, rong, chuRong, children }) {
  if (dangTai) return <DangTai />;
  if (loi) return <BaoLoi loi={loi} onThuLai={onThuLai} />;
  if (rong) return <Rong>{chuRong}</Rong>;
  return children;
}

export function HopThoai({ mo, tieuDe, onDong, children, chan, rong = 'max-w-lg', khoaDong = false }) {
  useEffect(() => {
    if (!mo) return undefined;
    const xuLyPhim = (e) => {
      if (e.key === 'Escape' && !khoaDong) onDong?.();
    };
    document.addEventListener('keydown', xuLyPhim);
    const cu = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', xuLyPhim);
      document.body.style.overflow = cu;
    };
  }, [mo, onDong, khoaDong]);

  if (!mo) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-zinc-900/40 p-4 pt-[8vh]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !khoaDong) onDong?.();
      }}
    >
      <div role="dialog" aria-modal="true" aria-label={tieuDe} className={ghep('w-full rounded-lg bg-white shadow-xl', rong)}>
        <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3 khong-in">
          <h2 className="text-base font-semibold text-zinc-900">{tieuDe}</h2>
          <button
            type="button"
            onClick={onDong}
            disabled={khoaDong}
            className="rounded px-2 py-1 text-sm text-zinc-500 hover:bg-zinc-100 disabled:opacity-50"
            aria-label="Đóng"
          >
            Đóng
          </button>
        </div>
        <div className="px-4 py-4">{children}</div>
        {chan && <div className="flex flex-wrap justify-end gap-2 border-t border-zinc-200 px-4 py-3 khong-in">{chan}</div>}
      </div>
    </div>
  );
}

/** Hộp xác nhận cho thao tác khó hoàn tác. */
export function XacNhan({ mo, tieuDe, noiDung, chuNut = 'Xác nhận', kieuNut = 'nguyHiem', dangXuLy, loi, onDongY, onHuy }) {
  return (
    <HopThoai
      mo={mo}
      tieuDe={tieuDe}
      onDong={onHuy}
      khoaDong={dangXuLy}
      chan={
        <>
          <Nut kieu="phu" onClick={onHuy} disabled={dangXuLy}>
            Quay lại
          </Nut>
          <Nut kieu={kieuNut} onClick={onDongY} dangXuLy={dangXuLy}>
            {chuNut}
          </Nut>
        </>
      }
    >
      <div className="space-y-3 text-sm text-zinc-700">
        <div>{noiDung}</div>
        <ThongBao tone="loi">{loi}</ThongBao>
      </div>
    </HopThoai>
  );
}

export function Tab({ cacTab, dangChon, onChon }) {
  return (
    <div className="mb-4 flex gap-1 border-b border-zinc-200" role="tablist">
      {cacTab.map((t) => (
        <button
          key={t.ma}
          type="button"
          role="tab"
          aria-selected={dangChon === t.ma}
          onClick={() => onChon(t.ma)}
          className={ghep(
            '-mb-px border-b-2 px-3 py-2 text-sm font-medium',
            dangChon === t.ma ? 'border-brand-700 text-brand-800' : 'border-transparent text-zinc-500 hover:text-zinc-800',
          )}
        >
          {t.nhan}
        </button>
      ))}
    </div>
  );
}

export { ghep };
