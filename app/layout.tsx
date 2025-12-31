import "./globals.css";
import type { Metadata } from "next";
import { ReactNode } from "react";

export const metadata: Metadata = {
  title: "WhatsApp Auto Reply",
  description:
    "Configure and test an automated WhatsApp Cloud API responder for inbound messages."
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <main className="min-h-screen">
          <div className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-6 py-12">
            {children}
          </div>
        </main>
      </body>
    </html>
  );
}
