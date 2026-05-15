import { type ReactNode } from 'react';
import Navigation from './Navigation';
import AsciiTunnel from './AsciiTunnel';

interface LayoutProps {
  children: ReactNode;
  isPhishing?: boolean;
}

export default function Layout({ children, isPhishing }: LayoutProps) {
  return (
    <div className="min-h-screen bg-[#050505] relative">
      <AsciiTunnel isPhishing={isPhishing} />
      <Navigation />
      <main className="relative z-10 pt-16">
        {children}
      </main>
    </div>
  );
}
