import './globals.css';

export const metadata = {
  title: 'Lucky & Power - Sistem Manajemen Keuangan',
  description: 'Sistem manajemen keuangan toko emas Lucky & Power',
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
