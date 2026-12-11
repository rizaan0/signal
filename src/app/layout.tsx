import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter_Tight, Schibsted_Grotesk } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const navGrotesk = Schibsted_Grotesk({
  variable: "--font-nav",
  subsets: ["latin"],
  weight: ["400", "500"],
});

const heroGrotesk = Inter_Tight({
  variable: "--font-hero",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "Signal",
  description: "Natural-language Gmail agent",
  icons: { icon: "/logo.png", apple: "/logo.png" },
};

const themeScript = `
try {
  var preference = localStorage.getItem("signal-theme") || "system";
  var resolved = preference === "system"
    ? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")
    : preference;
  document.documentElement.dataset.theme = resolved;
  document.documentElement.classList.toggle("dark", resolved === "dark");
} catch (_) {}
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${navGrotesk.variable} ${heroGrotesk.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
