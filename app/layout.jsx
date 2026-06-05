import './globals.css';

export const metadata = {
  title: 'Observatório Zodiacal · Dashboards',
  description: 'Repositório profissional de dashboards por constelação do zodíaco.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
