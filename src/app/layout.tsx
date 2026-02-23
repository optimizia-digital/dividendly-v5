import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "Dividendly - Tu Asesor de Inversión Inteligente",
  description: "Gestiona tu cartera de acciones con el Método Dividendly. Análisis objetivo, diversificación inteligente y recomendaciones personalizadas.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
