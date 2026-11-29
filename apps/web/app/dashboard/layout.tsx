import type { Metadata } from 'next';
import { type ReactNode, Suspense } from 'react';
import { DashboardShell } from '@/components/dashboard-shell';
import { noIndex } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Dashboard',
  robots: noIndex,
};

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <DashboardShell>{children}</DashboardShell>
    </Suspense>
  );
}
