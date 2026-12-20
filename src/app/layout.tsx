import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter_Tight, Schibsted_Grotesk } from "next/font/google";
import "./globals.css";
import { HeroPresence } from "@/components/hero-presence";
import { SceneShader } from "@/components/scene-shader";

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

const introScript = `
try {
  if (sessionStorage.getItem("signal-intro") === "1") {
    document.documentElement.dataset.introDone = "";
  }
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
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
      </head>
      <body className="flex min-h-full flex-col">
        <div className="relative flex min-h-full flex-1 flex-col">
          <SceneShader />
          <HeroPresence />
          <div className="relative z-10 flex min-h-full flex-1 flex-col">{children}</div>
        </div>
      </body>
    </html>
  );
}
