import './globals.css';

export const metadata = {
  title: 'Chris Cafe',
  description: 'Responsive, single-page web application for Chris Cafe',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&family=Outfit:wght@400;700;900&display=swap" rel="stylesheet" />
      </head>
      <body>
        <div className="app-bg" />
        <div className="app-overlay" />
        {children}
      </body>
    </html>
  );
}
