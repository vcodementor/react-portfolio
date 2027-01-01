import '../index.css';
import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import '../theme/built/google.css';

export const metadata = {
  title: 'Vivek Patel | Full Stack AI Developer',
  description: 'Vivek Patel, Full Stack AI Developer: AI agents, LLM apps, web, mobile and cloud.',
  icons: { icon: '/favicon.ico', apple: '/favicon/favicon-apple-touch.png' },
  manifest: '/manifest.json',
  other: { 'google-adsense-account': 'ca-pub-7552785346908832' },
};

export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#202124' };

const analytics = `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', 'G-MZ8TNF62BP');`;

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preload" href="/models/office.glb" as="fetch" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Google+Sans:wght@400;500;700&display=swap" />
        <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7552785346908832" crossOrigin="anonymous" />
        <script async src="https://www.googletagmanager.com/gtag/js?id=G-MZ8TNF62BP" />
        <script dangerouslySetInnerHTML={{ __html: analytics }} />
        {/* without scripts the plain page is all there is: no loader over it, nothing waiting to fade in */}
        <noscript><style>{'.loader{display:none!important}.reveal,.pop>li{opacity:1!important;transform:none!important}'}</style></noscript>
      </head>
      <body>{children}</body>
    </html>
  );
}
