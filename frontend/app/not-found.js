import Link from 'next/link';

export default function KhongTimThay() {
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="max-w-md rounded-lg border border-zinc-200 bg-white p-6 text-center">
        <h1 className="text-lg font-semibold text-zinc-900">Không tìm thấy trang</h1>
        <p className="mt-2 text-sm text-zinc-600">Đường dẫn này không tồn tại.</p>
        <Link href="/" className="mt-4 inline-block text-sm font-medium text-brand-700 hover:underline">
          Về trang chủ
        </Link>
      </div>
    </div>
  );
}
