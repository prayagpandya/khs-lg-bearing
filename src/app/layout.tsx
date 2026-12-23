import type { Metadata } from 'next';
import '../index.css';

export const metadata: Metadata = {
  title: 'KHS-LG Premium 3D Industrial Website',
  description:
    'KHS-LG — precision bearing solutions engineered for reliable motion. 50+ years of experience, 12,000+ customers served, 13,500+ KHS-LG SKUs, exporting to 25+ countries.',
  icons: {
    icon: [
      { url: '/favicon-32x32.png?v=khslg', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-16x16.png?v=khslg', sizes: '16x16', type: 'image/png' },
      { url: '/favicon.png?v=khslg', type: 'image/png' }
    ],
    shortcut: '/favicon.ico?v=khslg',
    apple: [{ url: '/apple-touch-icon.png?v=khslg', sizes: '180x180' }]
  },
  manifest: '/site.webmanifest'
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-theme="dark">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function () {
                try {
                  localStorage.removeItem('khs-lg-theme');
                  document.documentElement.classList.remove('theme-light');
                  document.documentElement.dataset.theme = 'dark';
                } catch (e) {}
              }());
            `
          }}
        />
      </head>
      <body>
        <div id="root">{children}</div>
      </body>
    </html>
  );
}
