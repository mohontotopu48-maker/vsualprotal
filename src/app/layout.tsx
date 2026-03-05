import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Providers } from "@/components/providers/session-provider";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Visual Digital Media - Internal Portal",
  description: "Internal management portal for Visual Digital Media team. Manage tasks, track projects, and collaborate efficiently.",
  keywords: ["Visual Digital Media", "Project Management", "Team Collaboration", "Internal Portal"],
  authors: [{ name: "Visual Digital Media Team" }],
  icons: {
    icon: "/logo.svg",
  },
  openGraph: {
    title: "Visual Digital Media Portal",
    description: "Internal management portal for team collaboration",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.variable} font-sans antialiased bg-background text-foreground`}
      >
        <Providers>
          {children}
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
