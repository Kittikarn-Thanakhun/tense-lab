export type TenseId =
  | "present-simple"
  | "present-continuous"
  | "past-simple"
  | "past-continuous"
  | "present-perfect"
  | "past-perfect"
  | "present-simple-passive"
  | "past-simple-passive";

export type TenseCategory = "Simple" | "Continuous" | "Perfect" | "Passive";

export type WordRole =
  | "subject"
  | "aux"
  | "v1"
  | "ving"
  | "v2"
  | "v3"
  | "object"
  | "time"
  | "prep";

export type VerbForm = "V1" | "V2" | "V3" | "V-ing";

export type PracticeMode = "detective" | "builder";

export interface DetectiveQuestion {
  id: string;
  tenseId: TenseId;
  sentence: string;
  targetVerb: string;
  correctVerbForm: VerbForm;
  clueWords: string[];
  tenseOptions: TenseId[];
  explanation: string;
}

export interface BuilderBlock {
  id: string;
  text: string;
  role: WordRole;
}

export interface BuilderQuestion {
  id: string;
  tenseId: TenseId;
  prompt: string;
  blocks: BuilderBlock[];
  answer: string[];
  hint: string;
  explanation: string;
}
