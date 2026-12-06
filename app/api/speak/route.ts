import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";
import { NEURAL_VOICES } from "@/lib/constants";
import type {
  AppLanguage,
  VoiceGender,
} from "@/types/conversation";

const MAX_TEXT_LENGTH = 1000;
const GOOGLE_SEGMENT_LENGTH = 200;
const GOOGLE_TTS_URL = "https://translate.google.com/translate_tts";

interface SpeakRequestBody {
  text?: unknown;
  lang?: unknown;
  gender?: unknown;
}

interface ErrorDetails {
  message?: unknown;
  code?: unknown;
  statusCode?: unknown;
  cause?: unknown;
}

const NETWORK_ERROR_CODES = new Set([
  "ECONNRESET",
  "ECONNREFUSED",
  "ENOTFOUND",
  "EAI_AGAIN",
  "ETIMEDOUT",
  "EHOSTUNREACH",
  "ENETUNREACH",
  "EPIPE",
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function normalizeLanguage(value: unknown): AppLanguage | null {
  if (value === undefined || value === "id" || value === "id-ID") {
    return "id-ID";
  }
  if (value === "en" || value === "en-US") return "en-US";
  return null;
}

function normalizeGender(value: unknown): VoiceGender | null {
  if (value === undefined || value === "female") return "female";
  if (value === "male") return "male";
  return null;
}

function escapeSsmlText(text: string) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function isNetworkError(error: unknown) {
  const causes: ErrorDetails[] = [];
  let current = error;

  while (isRecord(current)) {
    const details = current as ErrorDetails;
    causes.push(details);
    current = details.cause;
  }

  if (causes.some((cause) => typeof cause.statusCode === "number")) {
    return false;
  }

  return causes.some((cause) => {
    if (
      typeof cause.code === "string" &&
      NETWORK_ERROR_CODES.has(cause.code)
    ) {
      return true;
    }

    return (
      typeof cause.message === "string" &&
      /network|timed out|connection (?:closed|timed out)|socket hang up|websocket error/i.test(
        cause.message,
      )
    );
  });
}

function splitLongSentence(sentence: string) {
  const parts: string[] = [];
  let current = "";

  for (const word of sentence.split(/\s+/u)) {
    if (word.length > GOOGLE_SEGMENT_LENGTH) {
      if (current) parts.push(current);
      current = "";
      for (let index = 0; index < word.length; index += GOOGLE_SEGMENT_LENGTH) {
        parts.push(word.slice(index, index + GOOGLE_SEGMENT_LENGTH));
      }
      continue;
    }

    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length > GOOGLE_SEGMENT_LENGTH) {
      if (current) parts.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }

  if (current) parts.push(current);
  return parts;
}

function splitForGoogle(text: string) {
  const sentences = text.split(/(?<=[.!?。！？])\s+/u).filter(Boolean);
  const segments: string[] = [];
  let current = "";

  for (const sentence of sentences) {
    if (sentence.length > GOOGLE_SEGMENT_LENGTH) {
      if (current) segments.push(current);
      current = "";
      segments.push(...splitLongSentence(sentence));
      continue;
    }

    const candidate = current ? `${current} ${sentence}` : sentence;
    if (candidate.length > GOOGLE_SEGMENT_LENGTH) {
      if (current) segments.push(current);
      current = sentence;
    } else {
      current = candidate;
    }
  }

  if (current) segments.push(current);
  return segments;
}

async function synthesizeWithGoogle(text: string, language: AppLanguage) {
  const languageCode = language === "id-ID" ? "id" : "en";
  const chunks: Uint8Array[] = [];

  for (const segment of splitForGoogle(text)) {
    const params = new URLSearchParams({
      ie: "UTF-8",
      client: "tw-ob",
      tl: languageCode,
      q: segment,
    });
    const response = await fetch(
      `${GOOGLE_TTS_URL}?${params.toString()}`,
      {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        },
        cache: "no-store",
      },
    );
    if (!response.ok) {
      throw new Error(`Google TTS returned HTTP ${response.status}.`);
    }
    chunks.push(new Uint8Array(await response.arrayBuffer()));
  }

  const totalLength = chunks.reduce((total, chunk) => total + chunk.length, 0);
  if (totalLength === 0) throw new Error("Google TTS returned empty audio.");

  const audio = new Uint8Array(totalLength);
  let offset = 0;
  for (const chunk of chunks) {
    audio.set(chunk, offset);
    offset += chunk.length;
  }
  return audio;
}

async function collectAudio(
  audioStream: AsyncIterable<Buffer | Uint8Array | string>,
) {
  const chunks: Buffer[] = [];
  for await (const chunk of audioStream) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }

  const output = Buffer.concat(chunks);
  if (output.length === 0) throw new Error("Edge TTS returned empty audio.");
  return new Uint8Array(output);
}

function audioResponse(audio: Uint8Array) {
  const body = new ArrayBuffer(audio.byteLength);
  new Uint8Array(body).set(audio);
  return new Response(body, {
    headers: {
      "Content-Type": "audio/mpeg",
      "Cache-Control": "no-store",
    },
  });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  if (!isRecord(body)) {
    return Response.json({ error: "Request body must be an object." }, { status: 400 });
  }

  const { text, lang, gender } = body as SpeakRequestBody;
  if (typeof text !== "string" || !text.trim()) {
    return Response.json({ error: "Text is required." }, { status: 400 });
  }
  if (text.length > MAX_TEXT_LENGTH) {
    return Response.json(
      { error: "Text cannot exceed 1000 characters." },
      { status: 413 },
    );
  }

  const language = normalizeLanguage(lang);
  if (!language) {
    return Response.json(
      { error: "Language must be id-ID or en-US." },
      { status: 400 },
    );
  }

  const voiceGender = normalizeGender(gender);
  if (!voiceGender) {
    return Response.json(
      { error: "Voice gender must be female or male." },
      { status: 400 },
    );
  }

  const tts = new MsEdgeTTS({
    connectionTimeoutMs: 10_000,
    synthesisTimeoutMs: 60_000,
  });
  let clientClosed = false;
  const closeClient = () => {
    if (clientClosed) return;
    tts.close();
    clientClosed = true;
  };

  try {
    await tts.setMetadata(
      NEURAL_VOICES[language][voiceGender],
      OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3,
    );
    const { audioStream } = tts.toStream(escapeSsmlText(text.trim()));
    return audioResponse(await collectAudio(audioStream));
  } catch (error) {
    closeClient();
    if (!isNetworkError(error)) {
      return Response.json(
        { error: "Neural voice generation failed." },
        { status: 502 },
      );
    }

    try {
      return audioResponse(await synthesizeWithGoogle(text.trim(), language));
    } catch {
      return Response.json(
        { error: "Neural and fallback voice services are unavailable." },
        { status: 502 },
      );
    }
  } finally {
    closeClient();
  }
}
