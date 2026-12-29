import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: {
    default: 'Dealer Admin Portal',
    template: '%s | Admin — Saif Canada Auto',
  },
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="admin-surface bg-[#F7F7F8] text-[#0A0A0A] min-h-[calc(100vh-140px)]">
      {children}
    </div>
  );
}
