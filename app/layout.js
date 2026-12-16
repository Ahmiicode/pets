import { Fraunces, Inter } from "next/font/google";
import "./globals.css";
import "./styles/app-shell.css";
import AppChrome from "@/components/AppChrome";

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
  display: "swap",
});
const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata = {
  title: "PawPoint",
  description: "Digital vaccination records, nearby open vet clinics, and an AI first-aid chatbot for your pet.",
};

export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#0E8C8A" };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable}`}>
      <body>
        {children}
        <AppChrome />
      </body>
    </html>
  );
}
