import {
  Difficulty,
  TenseCategory,
  TenseId,
  TenseTimeGroup,
  WordRole,
} from "@/types/grammar";

export interface TenseMeta {
  id: TenseId;
  name: string;
  thaiName: string;
  timeGroup: TenseTimeGroup;
  category: TenseCategory;
  formula: { text: string; role: WordRole }[];
  shortRule: string;
  usageTip: string;
  commonMistake: string;
  signalWords: string[];
  example: string;
  exampleThai: string;
}

export const tenseTimeGroups: TenseTimeGroup[] = [
  "Present",
  "Past",
  "Future",
  "Passive",
];

export const timeGroupMeta: Record<
  TenseTimeGroup,
  { label: string; thaiLabel: string; badgeClass: string }
> = {
  Present: {
    label: "Present",
    thaiLabel: "ปัจจุบัน (4 Tense)",
    badgeClass:
      "bg-teal-50 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300",
  },
  Past: {
    label: "Past",
    thaiLabel: "อดีต (4 Tense)",
    badgeClass:
      "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  },
  Future: {
    label: "Future",
    thaiLabel: "อนาคต (4 Tense)",
    badgeClass:
      "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300",
  },
  Passive: {
    label: "Passive เสริม",
    thaiLabel: "ถูกกระทำ (2 รูปเสริม)",
    badgeClass:
      "bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300",
  },
};

export const difficultyMeta: Record<
  Difficulty,
  { label: string; badgeClass: string }
> = {
  easy: {
    label: "ง่าย",
    badgeClass:
      "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300",
  },
  medium: {
    label: "กลาง",
    badgeClass:
      "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300",
  },
  hard: {
    label: "ยาก",
    badgeClass:
      "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300",
  },
};

export const tenseCategories: TenseCategory[] = [
  "Simple",
  "Continuous",
  "Perfect",
  "Perfect Continuous",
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
    description: "am/is/are, was/were, have/has/had, will, been",
  },
  v1: {
    label: "กริยาช่อง 1 (V1)",
    shortLabel: "V1",
    description: "รูปปัจจุบันหรือกริยาพื้นฐาน (หลัง will ใช้ V1 รูปเดิม)",
  },
  ving: {
    label: "กริยา -ing (V-ing)",
    shortLabel: "V-ing",
    description: "เหตุการณ์ที่กำลังดำเนินอยู่หรือทำต่อเนื่อง",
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
    description: "in, at, to, for, since, when, before, by",
  },
};

export const tenses: TenseMeta[] = [
  // === PRESENT (4) ===
  {
    id: "present-simple",
    name: "Present Simple",
    thaiName: "ปัจจุบันธรรมดา",
    timeGroup: "Present",
    category: "Simple",
    formula: [
      { text: "S", role: "subject" },
      { text: "+", role: "object" },
      { text: "V1 (s/es)", role: "v1" },
    ],
    shortRule: "ใช้กับกิจวัตร ความจริงทั่วไป และตารางเวลาที่แน่นอน",
    usageTip:
      "ประธานเอกพจน์ (he, she, it) เติม s/es ที่กริยา; พหูพจน์ใช้ V1 รูปเดิม",
    commonMistake:
      "อย่าเติม s หลังประธานพหูพจน์ หรือลืมเติม s หลัง he/she/it",
    signalWords: ["every day", "always", "usually", "often", "at 8 am"],
    example: "She cooks dinner every day.",
    exampleThai: "เธอทำอาหารเย็นทุกวัน",
  },
  {
    id: "present-continuous",
    name: "Present Continuous",
    thaiName: "ปัจจุบันกำลังทำ",
    timeGroup: "Present",
    category: "Continuous",
    formula: [
      { text: "S", role: "subject" },
      { text: "+", role: "object" },
      { text: "am/is/are", role: "aux" },
      { text: "+", role: "object" },
      { text: "V-ing", role: "ving" },
    ],
    shortRule: "ใช้บอกเหตุการณ์ที่กำลังเกิดขึ้น ณ ขณะที่พูด หรือชั่วคราวช่วงนี้",
    usageTip:
      "I ใช้ am · he/she/it ใช้ is · you/we/they ใช้ are ตามด้วย V-ing",
    commonMistake: "อย่าลืมกริยาช่วย am/is/are หน้า V-ing",
    signalWords: ["now", "right now", "at the moment", "currently"],
    example: "They are cooking dinner now.",
    exampleThai: "พวกเขากำลังทำอาหารเย็นตอนนี้",
  },
  {
    id: "present-perfect",
    name: "Present Perfect",
    thaiName: "ปัจจุบันสมบูรณ์",
    timeGroup: "Present",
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
    signalWords: ["already", "just", "before", "twice", "this month", "yet"],
    example: "She has cooked dinner already.",
    exampleThai: "เธอทำอาหารเย็นเสร็จเรียบร้อยแล้ว",
  },
  {
    id: "present-perfect-continuous",
    name: "Present Perfect Continuous",
    thaiName: "ปัจจุบันสมบูรณ์กำลังทำ",
    timeGroup: "Present",
    category: "Perfect Continuous",
    formula: [
      { text: "S", role: "subject" },
      { text: "+", role: "object" },
      { text: "have/has", role: "aux" },
      { text: "+", role: "object" },
      { text: "been", role: "aux" },
      { text: "+", role: "object" },
      { text: "V-ing", role: "ving" },
    ],
    shortRule:
      "ใช้เน้นระยะเวลาของเหตุการณ์ที่เริ่มในอดีตและยังทำต่อเนื่องมาจนถึงตอนนี้",
    usageTip: "สังเกตโครงสร้าง have/has + been + V-ing มักคู่กับ for / since / all morning",
    commonMistake:
      "อย่าลืมคำว่า been ระหว่าง have/has กับ V-ing (เช่น ❌ has studying → ✅ has been studying)",
    signalWords: ["for two hours", "since morning", "all day", "recently"],
    example: "She has been studying for two hours.",
    exampleThai: "เธออ่านหนังสือมาอย่างต่อเนื่อง 2 ชั่วโมงแล้ว",
  },

  // === PAST (4) ===
  {
    id: "past-simple",
    name: "Past Simple",
    thaiName: "อดีตธรรมดา",
    timeGroup: "Past",
    category: "Simple",
    formula: [
      { text: "S", role: "subject" },
      { text: "+", role: "object" },
      { text: "V2", role: "v2" },
    ],
    shortRule: "ใช้กับเหตุการณ์ที่เกิดขึ้นและจบลงแล้วในอดีตอย่างชัดเจน",
    usageTip: "ประโยคบอกเล่าไม่มีกริยาช่วย (have/has/had) นำหน้า V2",
    commonMistake:
      "ระวังสับสน V2 กับ V3 ในกริยาที่รูปเหมือนกัน เช่น cooked, played, read, cut, lost",
    signalWords: ["yesterday", "last night", "last year", "ago", "in 2020"],
    example: "I cooked dinner yesterday.",
    exampleThai: "ฉันทำอาหารเย็นเมื่อวานนี้",
  },
  {
    id: "past-continuous",
    name: "Past Continuous",
    thaiName: "อดีตกำลังทำ",
    timeGroup: "Past",
    category: "Continuous",
    formula: [
      { text: "S", role: "subject" },
      { text: "+", role: "object" },
      { text: "was/were", role: "aux" },
      { text: "+", role: "object" },
      { text: "V-ing", role: "ving" },
    ],
    shortRule: "ใช้บอกเหตุการณ์ที่กำลังดำเนินอยู่ในช่วงเวลาหนึ่งของอดีต",
    usageTip:
      "มักใช้คู่กับ Past Simple (when + V2) เพื่อบอกเหตุการณ์ที่กำลังทำแล้วมีอีกอย่างแทรก",
    commonMistake:
      "อย่าใช้ is/am/are เมื่อบริบทอยู่ในอดีต — I/he/she/it ใช้ was, you/we/they ใช้ were",
    signalWords: ["at 5 pm", "at noon", "when", "while"],
    example: "She was cooking when I arrived.",
    exampleThai: "เธอกำลังทำอาหารตอนที่ฉันมาถึง",
  },
  {
    id: "past-perfect",
    name: "Past Perfect",
    thaiName: "อดีตสมบูรณ์",
    timeGroup: "Past",
    category: "Perfect",
    formula: [
      { text: "S", role: "subject" },
      { text: "+", role: "object" },
      { text: "had", role: "aux" },
      { text: "+", role: "object" },
      { text: "V3", role: "v3" },
    ],
    shortRule: "ใช้กับเหตุการณ์ที่เกิดขึ้นและเสร็จก่อนอีกเหตุการณ์หนึ่งในอดีต",
    usageTip:
      "ใช้ had กับประธานทุกตัว ตามด้วย V3 (เกิดก่อน = had + V3, เกิดทีหลัง = V2)",
    commonMistake: "อย่าสลับใช้ have/has เมื่อมีอีกเหตุการณ์ในอดีตกำกับอยู่",
    signalWords: ["before", "already", "by the time", "after"],
    example: "She had left before I arrived.",
    exampleThai: "เธอออกไปแล้วก่อนที่ฉันจะมาถึง",
  },
  {
    id: "past-perfect-continuous",
    name: "Past Perfect Continuous",
    thaiName: "อดีตสมบูรณ์กำลังทำ",
    timeGroup: "Past",
    category: "Perfect Continuous",
    formula: [
      { text: "S", role: "subject" },
      { text: "+", role: "object" },
      { text: "had", role: "aux" },
      { text: "+", role: "object" },
      { text: "been", role: "aux" },
      { text: "+", role: "object" },
      { text: "V-ing", role: "ving" },
    ],
    shortRule:
      "ใช้เน้นความต่อเนื่องของเหตุการณ์ที่ทำมาพักใหญ่ก่อนอีกเหตุการณ์ในอดีตจะเกิด",
    usageTip: "ใช้ had + been + V-ing กับประธานทุกตัว คู่กับ for + ระยะเวลา และ before/when + V2",
    commonMistake:
      "อย่าสับสนกับ Past Continuous — ถ้ามีระยะเวลาสะสมก่อนเหตุการณ์อดีต (for an hour before...) ให้ใช้ had been + V-ing",
    signalWords: ["for an hour before", "for years before", "since", "when"],
    example: "They had been waiting for an hour before the bus came.",
    exampleThai: "พวกเขารอมานาน 1 ชั่วโมงแล้วก่อนที่รถบัสจะมาถึง",
  },

  // === FUTURE (4) ===
  {
    id: "future-simple",
    name: "Future Simple",
    thaiName: "อนาคตธรรมดา",
    timeGroup: "Future",
    category: "Simple",
    formula: [
      { text: "S", role: "subject" },
      { text: "+", role: "object" },
      { text: "will", role: "aux" },
      { text: "+", role: "object" },
      { text: "V1", role: "v1" },
    ],
    shortRule: "ใช้กับการตัดสินใจทันที การคาดการณ์ สัญญา และเหตุการณ์ในอนาคต",
    usageTip: "หลัง will ต้องตามด้วย V1 รูปเดิมเสมอ (ไม่เติม s, ed หรือ ing)",
    commonMistake:
      "อย่าผันกริยาหลัง will (เช่น ❌ will goes / will went → ✅ will go)",
    signalWords: ["tomorrow", "next week", "soon", "tonight", "in 2030"],
    example: "She will call you tomorrow.",
    exampleThai: "เธอจะโทรหาคุณพรุ่งนี้",
  },
  {
    id: "future-continuous",
    name: "Future Continuous",
    thaiName: "อนาคตกำลังทำ",
    timeGroup: "Future",
    category: "Continuous",
    formula: [
      { text: "S", role: "subject" },
      { text: "+", role: "object" },
      { text: "will", role: "aux" },
      { text: "+", role: "object" },
      { text: "be", role: "aux" },
      { text: "+", role: "object" },
      { text: "V-ing", role: "ving" },
    ],
    shortRule: "ใช้บอกเหตุการณ์ที่จะกำลังดำเนินอยู่ ณ จุดเวลาหนึ่งในอนาคต",
    usageTip: "สังเกตจุดเวลาชัดเจนในอนาคต เช่น at 8 pm tomorrow, this time next week + will be V-ing",
    commonMistake:
      "อย่าลืมคำว่า be หลัง will (เช่น ❌ will working → ✅ will be working)",
    signalWords: ["this time tomorrow", "at 8 pm tonight", "at noon tomorrow"],
    example: "I will be flying to Tokyo this time tomorrow.",
    exampleThai: "พรุ่งนี้เวลานี้ฉันกำลังจะนั่งเครื่องบินไปโตเกียว",
  },
  {
    id: "future-perfect",
    name: "Future Perfect",
    thaiName: "อนาคตสมบูรณ์",
    timeGroup: "Future",
    category: "Perfect",
    formula: [
      { text: "S", role: "subject" },
      { text: "+", role: "object" },
      { text: "will", role: "aux" },
      { text: "+", role: "object" },
      { text: "have", role: "aux" },
      { text: "+", role: "object" },
      { text: "V3", role: "v3" },
    ],
    shortRule: "ใช้บอกเหตุการณ์ที่จะทำเสร็จสมบูรณ์แล้วก่อนถึงจุดเวลาหนึ่งในอนาคต",
    usageTip: "ใช้ will + have + V3 กับประธานทุกตัว (ไม่ใช้ will has) มักมีคำว่า by + เวลาในอนาคต",
    commonMistake:
      "อย่าใช้ will has แม้ประธานเป็น he/she/it (เช่น ❌ She will has finished → ✅ She will have finished)",
    signalWords: ["by tomorrow", "by next Friday", "by 2030", "by the time"],
    example: "She will have finished the report by Friday.",
    exampleThai: "เธอจะทำรายงานเสร็จเรียบร้อยแล้วภายในวันศุกร์",
  },
  {
    id: "future-perfect-continuous",
    name: "Future Perfect Continuous",
    thaiName: "อนาคตสมบูรณ์กำลังทำ",
    timeGroup: "Future",
    category: "Perfect Continuous",
    formula: [
      { text: "S", role: "subject" },
      { text: "+", role: "object" },
      { text: "will", role: "aux" },
      { text: "+", role: "object" },
      { text: "have", role: "aux" },
      { text: "+", role: "object" },
      { text: "been", role: "aux" },
      { text: "+", role: "object" },
      { text: "V-ing", role: "ving" },
    ],
    shortRule:
      "ใช้เน้นระยะเวลาสะสมของเหตุการณ์ที่จะดำเนินต่อเนื่องไปจนครบกำหนดในอนาคต",
    usageTip: "มักมีครบทั้ง 2 คำใบ้: ระยะเวลา (for 5 years) + จุดเวลาในอนาคต (by next month)",
    commonMistake:
      "อย่าสลับลำดับกริยาช่วย — ต้องเรียง will + have + been + V-ing เสมอ",
    signalWords: ["for 5 years by", "for three hours by", "by next year"],
    example: "By June, I will have been working here for five years.",
    exampleThai: "เมื่อถึงเดือนมิถุนายน ฉันจะทำงานที่นี่ครบ 5 ปีพอดี",
  },

  // === PASSIVE VOICE BONUS (2) ===
  {
    id: "present-simple-passive",
    name: "Present Simple Passive",
    thaiName: "ปัจจุบันถูกกระทำ (เสริม)",
    timeGroup: "Passive",
    category: "Passive",
    formula: [
      { text: "S", role: "subject" },
      { text: "+", role: "object" },
      { text: "am/is/are", role: "aux" },
      { text: "+", role: "object" },
      { text: "V3", role: "v3" },
    ],
    shortRule: "ใช้เมื่อประธานเป็นผู้ถูกกระทำในปัจจุบัน หรือเป็นเรื่องที่ทำเป็นประจำ",
    usageTip:
      "สังเกต V.to be (am/is/are) + V3 และมักมีคำบอกเวลาอย่าง every day",
    commonMistake:
      "อย่าลืมเปลี่ยนกริยาเป็น V3 หลัง am/is/are ในประโยคถูกกระทำ",
    signalWords: ["every day", "by", "in many countries"],
    example: "The cake is made every day.",
    exampleThai: "เค้กถูกทำทุกวัน",
  },
  {
    id: "past-simple-passive",
    name: "Past Simple Passive",
    thaiName: "อดีตถูกกระทำ (เสริม)",
    timeGroup: "Passive",
    category: "Passive",
    formula: [
      { text: "S", role: "subject" },
      { text: "+", role: "object" },
      { text: "was/were", role: "aux" },
      { text: "+", role: "object" },
      { text: "V3", role: "v3" },
    ],
    shortRule: "ใช้เมื่อประธานเป็นผู้ถูกกระทำและเหตุการณ์จบไปแล้วในอดีต",
    usageTip:
      "สังเกต was/were + V3 ต่างจาก Past Simple ธรรมดาตรงที่มี was/were นำหน้า",
    commonMistake:
      "อย่าสับสน was/were + V3 (Passive) กับ was/were + V-ing (Past Continuous)",
    signalWords: ["yesterday", "last year", "last night", "in 2020", "by"],
    example: "The cake was made yesterday.",
    exampleThai: "เค้กถูกทำเมื่อวานนี้",
  },
];

export const STANDARD_12_TENSE_IDS: TenseId[] = tenses
  .filter((t) => t.timeGroup !== "Passive")
  .map((t) => t.id);

export const ALL_TENSE_IDS: TenseId[] = tenses.map((t) => t.id);

export function getTensesByTimeGroup(group: TenseTimeGroup): TenseMeta[] {
  return tenses.filter((t) => t.timeGroup === group);
}

export function safeGetTense(id: string): TenseMeta | undefined {
  return tenses.find((tense) => tense.id === id);
}

export function getTense(id: TenseId): TenseMeta {
  return tenses.find((tense) => tense.id === id) ?? tenses[0];
}
