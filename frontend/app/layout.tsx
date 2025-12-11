import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import "./globals.css";

export const metadata: Metadata = {
  title: "PhysioFlow - Clinical Management",
  description: "Premium Physiotherapy Management System",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        <main style={{ padding: '0 0 2rem 0' }}>{children}</main>
      </body>
    </html>
  );
}
