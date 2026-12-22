import { TenseCategory, TenseId, WordRole } from "@/types/grammar";

export interface TenseMeta {
  id: TenseId;
  name: string;
  thaiName: string;
  category: TenseCategory;
  formula: { text: string; role: WordRole }[];
  shortRule: string;
  usageTip: string;
  commonMistake: string;
  signalWords: string[];
  example: string;
  exampleThai: string;
}

export const tenseCategories: TenseCategory[] = [
  "Simple",
  "Continuous",
  "Perfect",
  "Passive",
];

export const roleMeta: Record<
  WordRole,
  { label: string; shortLabel: string; description: string }
> = {
  subject: {
    label: "ประธาน (Subject)",
    shortLabel: "ประธาน",
    description: "ผู้กระทำหรือสิ่งที่ถูกกล่าวถึง",
  },
  aux: {
    label: "กริยาช่วย (Auxiliary)",
    shortLabel: "กริยาช่วย",
    description: "am/is/are, was/were, have/has/had",
  },
  v1: {
    label: "กริยาช่อง 1 (V1)",
    shortLabel: "V1",
    description: "รูปปัจจุบันหรือกริยาพื้นฐาน",
  },
  ving: {
    label: "กริยา -ing (V-ing)",
    shortLabel: "V-ing",
    description: "เหตุการณ์ที่กำลังดำเนินอยู่",
  },
  v2: {
    label: "กริยาช่อง 2 (V2)",
    shortLabel: "V2",
    description: "อดีตที่จบลงไปแล้ว (ไม่มีกริยาช่วย)",
  },
  v3: {
    label: "กริยาช่อง 3 (V3)",
    shortLabel: "V3",
    description: "ใช้หลัง have/has/had หรือ V.to be (Passive)",
  },
  object: {
    label: "กรรม / ส่วนขยาย",
    shortLabel: "กรรม",
    description: "คำนามหรือส่วนเติมเต็มประโยค",
  },
  time: {
    label: "คำบอกเวลา (Time)",
    shortLabel: "เวลา",
    description: "คำใบ้สำคัญในการแยก Tense",
  },
  prep: {
    label: "บุพบท / คำเชื่อม",
    shortLabel: "เชื่อม",
    description: "in, at, to, when, before",
  },
};

export const tenses: TenseMeta[] = [
  {
    id: "present-simple",
    name: "Present Simple",
    thaiName: "ปัจจุบันธรรมดา",
    category: "Simple",
    formula: [
      { text: "S", role: "subject" },
      { text: "+", role: "object" },
      { text: "V1 (s/es)", role: "v1" },
    ],
    shortRule: "ใช้กับกิจวัตร ความจริงทั่วไป และตารางเวลา",
    usageTip: "ประธานเอกพจน์ (he, she, it) เติม s/es ที่กริยา; พหูพจน์ใช้ V1 รูปเดิม",
    commonMistake: "อย่าเติม s หลังประธานพหูพจน์ หรือลืมเติม s หลัง he/she/it",
    signalWords: ["every day", "always", "usually", "often", "at 8 am"],
    example: "She cooks dinner every day.",
    exampleThai: "เธอทำอาหารเย็นทุกวัน",
  },
  {
    id: "present-continuous",
    name: "Present Continuous",
    thaiName: "ปัจจุบันกำลังทำ",
    category: "Continuous",
    formula: [
      { text: "S", role: "subject" },
      { text: "+", role: "object" },
      { text: "am/is/are", role: "aux" },
      { text: "+", role: "object" },
      { text: "V-ing", role: "ving" },
    ],
    shortRule: "ใช้บอกเหตุการณ์ที่กำลังเกิดขึ้น ณ ขณะที่พูด",
    usageTip: "I ใช้ am · he/she/it ใช้ is · you/we/they ใช้ are ตามด้วย V-ing",
    commonMistake: "อย่าลืมกริยาช่วย am/is/are หน้า V-ing",
    signalWords: ["now", "right now", "at the moment", "currently"],
    example: "They are cooking now.",
    exampleThai: "พวกเขากำลังทำอาหารตอนนี้",
  },
  {
    id: "past-simple",
    name: "Past Simple",
    thaiName: "อดีตธรรมดา",
    category: "Simple",
    formula: [
      { text: "S", role: "subject" },
      { text: "+", role: "object" },
      { text: "V2", role: "v2" },
    ],
    shortRule: "ใช้กับเหตุการณ์ที่เกิดขึ้นและจบลงแล้วในอดีตอย่างชัดเจน",
    usageTip: "ประโยคบอกเล่าไม่มีกริยาช่วย (have/has/had) นำหน้า V2",
    commonMistake: "ระวังสับสน V2 กับ V3 ในกริยาที่รูปเหมือนกัน เช่น cooked, played, read, cut, lost",
    signalWords: ["yesterday", "last night", "last year", "ago", "in 2020"],
    example: "I cooked dinner yesterday.",
    exampleThai: "ฉันทำอาหารเย็นเมื่อวานนี้",
  },
  {
    id: "past-continuous",
    name: "Past Continuous",
    thaiName: "อดีตกำลังทำ",
    category: "Continuous",
    formula: [
      { text: "S", role: "subject" },
      { text: "+", role: "object" },
      { text: "was/were", role: "aux" },
      { text: "+", role: "object" },
      { text: "V-ing", role: "ving" },
    ],
    shortRule: "ใช้บอกเหตุการณ์ที่กำลังดำเนินอยู่ในช่วงเวลาหนึ่งของอดีต",
    usageTip: "มักใช้คู่กับ Past Simple (when + V2) เพื่อบอกเหตุการณ์ที่กำลังทำแล้วมีอีกอย่างแทรก",
    commonMistake: "อย่าใช้ is/am/are เมื่อบริบทอยู่ในอดีต — I/he/she/it ใช้ was, you/we/they ใช้ were",
    signalWords: ["at 5 pm", "at noon", "when", "while"],
    example: "She was cooking when I arrived.",
    exampleThai: "เธอกำลังทำอาหารตอนที่ฉันมาถึง",
  },
  {
    id: "present-perfect",
    name: "Present Perfect",
    thaiName: "ปัจจุบันสมบูรณ์",
    category: "Perfect",
    formula: [
      { text: "S", role: "subject" },
      { text: "+", role: "object" },
      { text: "have/has", role: "aux" },
      { text: "+", role: "object" },
      { text: "V3", role: "v3" },
    ],
    shortRule: "ใช้กับเหตุการณ์ที่เพิ่งจบ เคยทำ หรือมีผลต่อเนื่องมาถึงปัจจุบัน",
    usageTip: "เห็น have/has นำหน้า กริยาที่ตามมาต้องเป็น V3 เสมอ",
    commonMistake: "อย่าใช้ V2 หลัง have/has (เช่น ❌ have saw → ✅ have seen)",
    signalWords: ["already", "just", "before", "twice", "this month"],
    example: "She has cooked dinner already.",
    exampleThai: "เธอทำอาหารเย็นเสร็จแล้ว",
  },
  {
    id: "past-perfect",
    name: "Past Perfect",
    thaiName: "อดีตสมบูรณ์",
    category: "Perfect",
    formula: [
      { text: "S", role: "subject" },
      { text: "+", role: "object" },
      { text: "had", role: "aux" },
      { text: "+", role: "object" },
      { text: "V3", role: "v3" },
    ],
    shortRule: "ใช้กับเหตุการณ์ที่เกิดขึ้นและเสร็จก่อนอีกเหตุการณ์หนึ่งในอดีต",
    usageTip: "ใช้ had กับประธานทุกตัว ตามด้วย V3 (เหตุการณ์เกิดก่อน = had+V3, เกิดทีหลัง = V2)",
    commonMistake: "อย่าสลับใช้ have/has เมื่อมีอีกเหตุการณ์ในอดีตกำกับอยู่",
    signalWords: ["before", "already", "by the time"],
    example: "She had left before I arrived.",
    exampleThai: "เธอออกไปแล้วก่อนที่ฉันจะมาถึง",
  },
  {
    id: "present-simple-passive",
    name: "Present Simple Passive",
    thaiName: "ปัจจุบันถูกกระทำ",
    category: "Passive",
    formula: [
      { text: "S", role: "subject" },
      { text: "+", role: "object" },
      { text: "am/is/are", role: "aux" },
      { text: "+", role: "object" },
      { text: "V3", role: "v3" },
    ],
    shortRule: "ใช้เมื่อประธานเป็นผู้ถูกกระทำในปัจจุบัน หรือเป็นเรื่องที่ทำเป็นประจำ",
    usageTip: "สังเกต V.to be (am/is/are) + V3 และมักมีคำบอกเวลาอย่าง every day",
    commonMistake: "อย่าลืมเปลี่ยนกริยาเป็น V3 หลัง am/is/are ในประโยคถูกกระทำ",
    signalWords: ["every day", "by", "in many countries"],
    example: "The cake is made every day.",
    exampleThai: "เค้กถูกทำทุกวัน",
  },
  {
    id: "past-simple-passive",
    name: "Past Simple Passive",
    thaiName: "อดีตถูกกระทำ",
    category: "Passive",
    formula: [
      { text: "S", role: "subject" },
      { text: "+", role: "object" },
      { text: "was/were", role: "aux" },
      { text: "+", role: "object" },
      { text: "V3", role: "v3" },
    ],
    shortRule: "ใช้เมื่อประธานเป็นผู้ถูกกระทำและเหตุการณ์จบไปแล้วในอดีต",
    usageTip: "สังเกต was/were + V3 ต่างจาก Past Simple ธรรมดาตรงที่มี was/were นำหน้า",
    commonMistake: "อย่าสับสน was/were + V3 (Passive) กับ was/were + V-ing (Past Continuous)",
    signalWords: ["yesterday", "last year", "last night", "in 2020", "by"],
    example: "The cake was made yesterday.",
    exampleThai: "เค้กถูกทำเมื่อวานนี้",
  },
];

export function safeGetTense(id: string): TenseMeta | undefined {
  return tenses.find((tense) => tense.id === id);
}

export function getTense(id: TenseId): TenseMeta {
  return tenses.find((tense) => tense.id === id) ?? tenses[0];
}
