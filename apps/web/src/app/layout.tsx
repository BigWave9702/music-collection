import type { Metadata } from 'next';
import '../style.css';
import { ThemeProvider } from '../components/theme-provider';
import { LanguageProvider } from '../components/language-provider';

const description =
  'Khám phá, quản lý và chia sẻ bộ sưu tập âm nhạc của bạn với MCollection: album, đĩa CD, vinyl và nghệ sĩ yêu thích.';
export const metadata: Metadata = {
  applicationName: 'MCollection',
  title: { default: 'MCollection | Bộ sưu tập âm nhạc của bạn', template: '%s | MCollection' },
  description,
  openGraph: {
    title: 'MCollection | Bộ sưu tập âm nhạc của bạn',
    description,
    siteName: 'MCollection',
    locale: 'vi_VN',
    type: 'website',
  },
  twitter: { card: 'summary', title: 'MCollection | Bộ sưu tập âm nhạc của bạn', description },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi">
      <body>
        <LanguageProvider>
          <ThemeProvider>{children}</ThemeProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
