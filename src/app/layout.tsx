import type { Metadata, Viewport } from "next";
import Network from "@/components/pilot/Network";
import QuestNavigation from "@/components/ui/QuestNavigation";
import "@/styles/fonts.css";
import "@/styles/design-system.css";
import "@/styles/navigation.css";
export const metadata: Metadata = {
  title: { default: "衢境 QU QUEST · 三怪寻踪", template: "%s · 衢境 QU QUEST" },
  description: "在水亭门数字艺术场景中开启《衢州古城 · 三怪寻踪》的探索。"
};
export const viewport: Viewport = {themeColor:"#101310", width:"device-width",initialScale:1};
export default function RootLayout({children}:{children:React.ReactNode}) {
  return <html lang="zh-CN"><body>{children}<Network/><QuestNavigation/></body></html>;
}


