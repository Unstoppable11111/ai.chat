import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { AnimatedBackground } from "@/components/shared/animated-background";
import { InteractiveEffects } from "@/components/shared/interactive-effects";
import { NavigationProgress } from "@/components/shared/navigation-progress";
import { CommandMenu } from "@/components/ui/command-menu";
import { ChatWidget } from "@/components/shared/chat-widget";
import { BackToTop } from "@/components/shared/back-to-top";
import { siteConfig } from "@/data/site";
import "./globals.css";
import { ChatProvider } from "@/components/chat/chat-provider";
import { AuthProvider } from "@/components/auth/auth-provider";
import { AuthModal } from "@/components/auth/auth-modal";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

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
      className={`${inter.variable} ${jetbrainsMono.variable} dark h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full bg-[#09090B] text-[#F4F4F5] selection:bg-[#38BDF8]/25 selection:text-[#F4F4F5]">
        <AuthProvider>
          <ChatProvider>
            <NavigationProgress />
            <AnimatedBackground />
            <InteractiveEffects />
            <div className="relative z-10 flex min-h-screen flex-col">
              <SiteHeader />
              <main className="flex-1 pt-16 sm:pt-20">{children}</main>
              <SiteFooter />
            </div>
            <ChatWidget />
            <BackToTop />
            <CommandMenu />
            <AuthModal />
          </ChatProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
