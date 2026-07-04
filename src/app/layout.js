import './globals.css';
import { Outfit } from 'next/font/google';
import Sidebar from '@/components/Sidebar';

const font = Outfit({ subsets: ['latin'] });

export const metadata = {
  title: 'QueueFlow Engine',
  description: 'High-performance distributed job scheduling platform',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={font.className}>
        <div className="app-container">
          <Sidebar />
          <main className="main-content">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
