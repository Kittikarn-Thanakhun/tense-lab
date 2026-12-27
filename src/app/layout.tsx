import type { Metadata, Viewport } from "next";
import { Noto_Sans_Thai, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ThemeProvider } from "@/components/ThemeProvider";
import { AuthProvider } from "@/components/AuthProvider";
import { AudioProvider } from "@/components/AudioProvider";
import { ProgressProvider } from "@/components/ProgressProvider";

const notoThai = Noto_Sans_Thai({
  variable: "--font-noto-thai",
  subsets: ["latin", "thai"],
  weight: ["400", "500", "600", "700", "800"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://tenselab.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "TenseLab - ฝึกไวยากรณ์ภาษาอังกฤษ แม่น V2 vs V3",
    template: "%s | TenseLab",
  },
  description:
    "ฝึกแยกความต่าง V2 vs V3 และเรียงโครงสร้างประโยคภาษาอังกฤษครบทั้ง 12 Tense (+ Passive Voice) เลือกระดับความยากได้ รองรับเสียงอ่านและซิงค์ข้ามอุปกรณ์",
  keywords: [
    "TenseLab",
    "ฝึกไวยากรณ์ภาษาอังกฤษ",
    "V2 vs V3",
    "English Tense",
    "Past Simple",
    "Present Perfect",
    "Passive Voice",
  ],
  openGraph: {
    type: "website",
    locale: "th_TH",
    siteName: "TenseLab",
    title: "TenseLab - ฝึกไวยากรณ์ภาษาอังกฤษ แม่น V2 vs V3",
    description:
      "ฝึกแยก V2 vs V3 และเรียงโครงสร้างประโยคครบ 12 Tense พร้อมเลือกระดับความยากและฟังเสียงอ่านได้",
  },
  twitter: {
    card: "summary_large_image",
    title: "TenseLab - ฝึกไวยากรณ์ภาษาอังกฤษ แม่น V2 vs V3",
    description:
      "ฝึกแยก V2 vs V3 และเรียงโครงสร้างประโยคครบ 12 Tense พร้อมเลือกระดับความยากและฟังเสียงอ่านได้",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f8fc" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1120" },
  ],
};

const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem('tenselab-theme');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (stored === 'dark' || (!stored && prefersDark)) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="th"
      suppressHydrationWarning
      className={`${notoThai.variable} ${jakarta.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="flex min-h-full flex-col overflow-x-hidden">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-indigo-600 focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-white"
        >
          ข้ามไปยังเนื้อหาหลัก
        </a>
        <ThemeProvider>
          <AuthProvider>
            <AudioProvider>
              <ProgressProvider>
                <Navbar />
                <main id="main-content" className="w-full flex-1">
                  {children}
                </main>
                <Footer />
              </ProgressProvider>
            </AudioProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
