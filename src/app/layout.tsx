import type { Metadata } from "next";
import localFont from "next/font/local";
import { name, description } from "@/content/site";
import "./globals.css";

const firaCode = localFont({
  src: "./FiraCode.ttf",
  variable: "--font-code",
  weight: "300 700",
});

export const metadata: Metadata = {
  title: `${name} | Portfolio`,
  description,
  icons: { icon: "/sigil.svg" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return <html lang="en" className={firaCode.variable}><body>{children}</body></html>;
}
