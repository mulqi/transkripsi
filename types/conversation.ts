export type SpeakerRole = "incoming" | "outgoing";

export type SpeechStatus = "idle" | "listening" | "speaking" | "error";

export type TextSize = "normal" | "large" | "xlarge";

export type AppLanguage = "id-ID" | "en-US";

export type VoiceGender = "female" | "male";

export interface ConversationMessage {
  id: string;
  text: string;
  role: SpeakerRole;
  createdAt: number;
}
