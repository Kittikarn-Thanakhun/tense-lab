import type { Metadata } from "next";
import { GuideContent } from "./GuideContent";

export const metadata: Metadata = {
  title: "สรุปสูตรโครงสร้าง 12 Tense (+ Passive Voice)",
  description:
    "รวมสูตรโครงสร้าง คำบอกเวลา กฎการใช้ ข้อควรระวัง และตัวอย่างประโยคภาษาอังกฤษครบทั้ง 12 Tense (Present, Past, Future) และ Passive Voice เสริม พร้อมเสียงอ่านและสีประจำหน้าที่คำ",
};

export default function GuidePage() {
  return <GuideContent />;
}
