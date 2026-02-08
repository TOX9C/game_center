import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Games",
  description: "Play games online or locally with friends",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
