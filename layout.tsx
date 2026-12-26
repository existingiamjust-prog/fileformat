import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta-sans",
});

export const metadata: Metadata = {
  title: "Smart Form Website with AI | School Event Registration",
  description:
    "Submit a form response saved to Google Sheets with an automatic 1-2 sentence AI summary, plus a password-protected admin panel.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={plusJakartaSans.variable}>
      <body className="min-h-screen bg-[#f4f6f9] text-[#1e293b] font-sans antialiased selection:bg-[#1e3a5f]/15 selection:text-[#1e3a5f]">
        {children}
      </body>
    </html>
  );
}
