import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Noto_Sans_Thai } from "next/font/google";
import "bootstrap/dist/css/bootstrap.min.css";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const notoThai = Noto_Sans_Thai({
  variable: "--font-thai",
  subsets: ["thai"],
});

export const metadata: Metadata = {
  title: "Let's Join us",
  description: "สมัครสมาชิกและเข้าสู่ระบบ",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover", // enables env(safe-area-inset-*) on notched phones
  themeColor: "#faf8f5", // mobile browser toolbar colour
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="th"
      className={`${geistSans.variable} ${geistMono.variable} ${notoThai.variable}`}
    >
      <body>
        {children}
        {/* <!-- Chatup Widget widget-01 --> */}
        <script
          defer
          src="https://yindee-widget.xenosoftthailand.com/chat-widget.js"
          data-chatup-widget
          data-widget-id="6b1b7d0962c632b21c4aecee"
        ></script>

        {/* <!-- Chatup Widget widget-02 (Mai) --> */}
        <script
          defer
          src="https://yindee-widget.xenosoftthailand.com/chat-widget.js"
          data-chatup-widget
          data-widget-id="6b1b74a762c632b21c4ae966"
        ></script>
      </body>
    </html>
  );
}
