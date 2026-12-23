import { Be_Vietnam_Pro } from 'next/font/google';
import { PhienProvider } from '@/components/PhienDangNhap';
import './globals.css';

const font = Be_Vietnam_Pro({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-be-vietnam',
  display: 'swap',
});

export const metadata = {
  title: 'Quản lý nhà sách',
  description: 'Web nội bộ quản lý bán hàng, kho và báo cáo của nhà sách',
};

export default function RootLayout({ children }) {
  return (
    <html lang="vi" className={font.variable}>
      <body className="font-sans antialiased">
        <PhienProvider>{children}</PhienProvider>
      </body>
    </html>
  );
}
