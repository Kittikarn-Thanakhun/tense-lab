import type { Metadata } from "next";
import { GuideContent } from "./GuideContent";

export const metadata: Metadata = {
  title: "สรุปสูตรโครงสร้าง 8 Tense",
  description:
    "รวมสูตรโครงสร้าง คำบอกเวลา กฎการใช้ ข้อควรระวัง และตัวอย่างประโยคภาษาอังกฤษทั้ง 8 Tense พร้อมสีประจำหน้าที่คำ",
};

export default function GuidePage() {
  return <GuideContent />;
}
