import type { Metadata } from 'next';
import '../style.css';
import { ThemeProvider } from '../components/theme-provider';
import { LanguageProvider } from '../components/language-provider';
import { AdminPreferencesProvider } from '../components/admin/admin-preferences';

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
    <html lang="vi" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var root=document.documentElement;try{var theme=localStorage.getItem('mcollection-theme');root.dataset.theme=theme==='light'?'light':'dark';var prefs=JSON.parse(localStorage.getItem('mcollection-admin-preferences')||'null');var colors=['blue','purple','green','orange','pink'];root.dataset.accent=prefs&&colors.indexOf(prefs.color)!==-1?prefs.color:'blue';}catch(e){root.dataset.theme=root.dataset.theme||'dark';root.dataset.accent=root.dataset.accent||'blue';}})();`,
          }}
        />
      </head>
      <body>
        <LanguageProvider>
          <ThemeProvider>
            <AdminPreferencesProvider>{children}</AdminPreferencesProvider>
          </ThemeProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
