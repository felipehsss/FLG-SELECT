import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'FLG Select', template: '%s | FLG Select' },
  description: 'Sistema de gestão da oficina MN Motors',
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const theme = (await cookies()).get('flg_theme')?.value === 'dark' ? 'dark' : 'light';
  return <html lang="pt-BR" data-theme={theme}><body>{children}</body></html>;
}
