import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Maddix Tools",
  description: "Extract addresses from text and edit network configuration files in the browser.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
