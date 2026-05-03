import type { ReactNode } from 'react';
import './globals.css';

// Root layout is a required Next.js file but contains no UI.
// <html> and <body> live in [locale]/layout.tsx so that lang and dir
// attributes update correctly on every locale change.
export default function RootLayout({ children }: { children: ReactNode }) {
  return children as React.ReactElement;
}
