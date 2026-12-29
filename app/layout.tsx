import type { Metadata, Viewport } from "next";
import { Hubot_Sans } from "next/font/google";
import { personal } from "@/data/personal";
import { shareable } from "@/lib/share";
import "./globals.css";

const hubot = Hubot_Sans({ subsets: ["latin"], axes: ["wdth"], variable: "--font-hubot", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(personal.site),
  ...shareable({ path: "/", title: `${personal.name} — ${personal.role}`, description: personal.summary }),
};

export const viewport: Viewport = { themeColor: "#050609", colorScheme: "dark" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={hubot.variable}>
      <body>{children}</body>
    </html>
  );
}
