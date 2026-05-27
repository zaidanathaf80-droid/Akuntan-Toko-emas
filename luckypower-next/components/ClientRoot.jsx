'use client';
import dynamic from 'next/dynamic';

// Disable SSR karena app pakai localStorage/sessionStorage
const MainApp = dynamic(() => import('@/components/MainApp'), { ssr: false });

export default function ClientRoot() {
  return <MainApp />;
}
