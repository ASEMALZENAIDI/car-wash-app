import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Car Wash Booking System",
  description: "Customer booking and admin management system",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}