import type { Metadata } from "next";
import { Geist, Geist_Mono, Newsreader } from "next/font/google";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { AnimatedBackground } from "@/components/shared/animated-background";
import { InteractiveEffects } from "@/components/shared/interactive-effects";
import { NavigationProgress } from "@/components/shared/navigation-progress";
import { ThemeProvider } from "@/components/shared/theme-provider";
import { CommandMenu } from "@/components/ui/command-menu";
import { ChatWidget } from "@/components/shared/chat-widget";
import { BackToTop } from "@/components/shared/back-to-top";
import { siteConfig } from "@/data/site";
import "./globals.css";
import { ChatProvider } from "@/components/chat/chat-provider";
import { AuthProvider } from "@/components/auth/auth-provider";
import { AuthModal } from "@/components/auth/auth-modal";

const geistSans = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
  display: "swap",
  adjustFontFallback: true,
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
  adjustFontFallback: true,
});

const editorialSerif = Newsreader({
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  variable: "--font-editorial-serif",
  display: "swap",
  adjustFontFallback: true,
});

const THEME_INIT_SCRIPT = `
(function() {
  try {
    var saved = localStorage.getItem("chen-studio-appearance");
    var theme = saved === "dark" ? "dark" : "light";
    var root = document.documentElement;
    root.classList.remove("dark", "light");
    root.classList.add(theme);
    root.style.colorScheme = theme;
  } catch (e) {}
})();
`;

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  keywords: [
    "personal tech portfolio",
    "development log",
    "creative coding",
    "web experiments",
    "personal projects",
    "个人技术展示",
    "项目记录",
    "构建日志",
    "学习笔记",
    "Next.js 个人网站",
    "网站开发记录",
  ],
  authors: [{ name: "Chen" }],
  creator: "Chen",
  openGraph: {
    type: "website",
    title: siteConfig.name,
    description: siteConfig.description,
    siteName: siteConfig.name,
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.name,
    description: siteConfig.description,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="zh-CN"
      className={`${geistSans.variable} ${geistMono.variable} ${editorialSerif.variable} light h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full bg-[var(--surface-canvas)] text-[var(--text-primary)] selection:bg-[#0B6BCB]/15 selection:text-[var(--text-primary)]">
        <ThemeProvider>
          <AuthProvider>
            <ChatProvider>
              <NavigationProgress />
              <AnimatedBackground />
              <InteractiveEffects />
              <div className="relative z-10 flex min-h-screen flex-col">
                <SiteHeader />
                <main className="flex-1 min-h-[calc(100dvh-4.5rem)] pt-16 sm:pt-[72px]">{children}</main>
                <SiteFooter />
              </div>
              <ChatWidget />
              <BackToTop />
              <CommandMenu />
              <AuthModal />
            </ChatProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
