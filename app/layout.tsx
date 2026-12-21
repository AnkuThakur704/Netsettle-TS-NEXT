import type { Metadata } from "next";
import "./globals.css";
import AuthProvider from "./AuthProvider";
import Navbar from "./Navbar";

export const metadata: Metadata = {
  title: "NetSettle",
  description: "Track shared trip expenses and settle balances."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <Navbar />
          <main>{children}</main>
        </AuthProvider>
      </body>
    </html>
  );
}
