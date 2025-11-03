'use client';

import { SidebarProvider } from '@/components/ui/sidebar';
import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/skeleton';

const AppContainer = dynamic(() => import('@/components/app-container'), {
  ssr: false,
  loading: () => <Skeleton className="h-screen w-full" />,
});

export default function Home() {
  return (
    <main>
      <SidebarProvider>
        <AppContainer />
      </SidebarProvider>
    </main>
  );
}
