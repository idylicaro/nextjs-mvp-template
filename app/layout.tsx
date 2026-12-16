import type { Metadata } from "next";
import type { ReactNode } from "react";
import "interface/styles/global.css";

export const metadata: Metadata = { title: "mvp-template" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
