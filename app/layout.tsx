import type { Metadata } from 'next';
import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  title: 'BlueGuard - Blue Team Training Platform',
  description: 'Master defensive cybersecurity through hands-on labs. Digital forensics, threat hunting, incident response, and SIEM analysis training.',
  keywords: 'blue team, defensive security, digital forensics, threat hunting, incident response, SIEM, cybersecurity training, EVTX analysis, memory forensics',
  authors: [{ name: 'BlueGuard Team' }],
  openGraph: {
    title: 'BlueGuard - Blue Team Training Platform',
    description: 'Master defensive cybersecurity through hands-on labs',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
      </head>
      <body className="cyber-grid">
        <Navbar />
        <main className="min-h-screen">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
