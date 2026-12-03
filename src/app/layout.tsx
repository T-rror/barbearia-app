import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "./flow.css";
import { cn } from "../lib/utils";


const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Studio | Gestão para barbearias",
  description: "Gestão e agendamento para barbearias",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      
      <body className={cn(geistSans.variable, geistMono.variable, "antialiased")}>
  {children}
</body>

    </html>
  );
}
