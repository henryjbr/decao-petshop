import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DeCão • Banho e tosa em São João da Boa Vista",
  description:
    "Conheça o espaço e a equipe da DeCão. Escolha o serviço e agende o banho e a tosa do seu cachorro em São João da Boa Vista, SP.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
