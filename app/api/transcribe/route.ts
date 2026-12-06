const GROQ_TRANSCRIPTION_URL =
  "https://api.groq.com/openai/v1/audio/transcriptions";
const MAX_AUDIO_SIZE_BYTES = 25 * 1024 * 1024;
const MAX_CONTEXT_LENGTH = 150;
const SUPPORTED_LANGUAGES = new Set(["id", "en"]);
const PRIMARY_MODEL = "whisper-large-v3";
const FALLBACK_MODEL = "whisper-large-v3-turbo";

interface GroqSegment {
  no_speech_prob?: unknown;
  avg_logprob?: unknown;
}

interface GroqTranscriptionResponse {
  text?: unknown;
  segments?: unknown;
  error?: {
    message?: unknown;
  };
}

interface TranscriptionRequest {
  audio: File;
  language: string;
  previousContext: string;
  apiKey: string;
  model: string;
}

function createPrompt(language: string, previousContext: string) {
  const instruction =
    language === "id"
      ? "Transkripsikan ucapan bahasa Indonesia dengan ejaan yang alami dan tanda baca yang tepat. Tuliskan hanya kata yang terdengar, jangan menambahkan kata."
      : "Transcribe the spoken English naturally with accurate punctuation. Include only words that are clearly spoken; do not add words.";
  const context = previousContext.trim().slice(-MAX_CONTEXT_LENGTH);
  return context
    ? `${instruction} Konteks transkrip sebelumnya: ${context}`
    : instruction;
}

function createGroqFormData({
  audio,
  language,
  previousContext,
  model,
}: Omit<TranscriptionRequest, "apiKey">) {
  const formData = new FormData();
  formData.append("file", audio, audio.name || "speech.webm");
  formData.append("model", model);
  formData.append("language", language);
  formData.append("response_format", "verbose_json");
  formData.append("temperature", "0");
  formData.append("prompt", createPrompt(language, previousContext));
  return formData;
}

function isModelUnavailable(response: Response, result: GroqTranscriptionResponse) {
  const message =
    typeof result.error?.message === "string"
      ? result.error.message.toLowerCase()
      : "";
  return (
    response.status === 404 ||
    (response.status === 400 &&
      (message.includes("model") || message.includes("whisper-large-v3")))
  );
}

function hasLowConfidenceSegments(segments: unknown): boolean {
  if (!Array.isArray(segments)) return false;
  return segments.some((segment: unknown) => {
    if (typeof segment !== "object" || segment === null) return false;
    const {
      no_speech_prob: noSpeechProbability,
      avg_logprob: averageLogProbability,
    } = segment as GroqSegment;
    return (
      (typeof noSpeechProbability === "number" &&
        noSpeechProbability > 0.6) ||
      (typeof averageLogProbability === "number" &&
        averageLogProbability < -1.0)
    );
  });
}

function normalizeText(text: string) {
  return text.toLocaleLowerCase().replace(/[\p{P}\p{S}\s]+/gu, " ").trim();
}

function isWhisperHallucination(text: string, prompt: string) {
  const normalizedText = normalizeText(text);
  const normalizedPrompt = normalizeText(prompt);
  if (!normalizedText || !/\p{L}/u.test(text)) return true;
  if (normalizedText === normalizedPrompt) return true;

  return [
    /terima kasih telah menonton/iu,
    /subtitles?\s+by/iu,
    /amara\.org/iu,
    /thanks for watching/iu,
    /thank you for watching/iu,
  ].some((pattern) => pattern.test(text));
}

async function requestTranscription(
  input: TranscriptionRequest,
): Promise<{ response: Response; result: GroqTranscriptionResponse }> {
  const response = await fetch(GROQ_TRANSCRIPTION_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${input.apiKey}` },
    body: createGroqFormData(input),
    cache: "no-store",
  });

  let result: GroqTranscriptionResponse;
  try {
    result = (await response.json()) as GroqTranscriptionResponse;
  } catch {
    throw new Error("Layanan transkripsi mengirim respons yang tidak valid.");
  }
  return { response, result };
}

export async function POST(request: Request) {
  let formData: FormData;

  try {
    formData = await request.formData();
  } catch {
    return Response.json(
      { error: "Formulir audio tidak valid atau tidak dapat dibaca." },
      { status: 400 },
    );
  }

  const audio = formData.get("audio");
  if (!(audio instanceof File) || audio.size === 0) {
    return Response.json(
      { error: "File audio wajib diisi dan tidak boleh kosong." },
      { status: 400 },
    );
  }
  if (audio.size > MAX_AUDIO_SIZE_BYTES) {
    return Response.json(
      { error: "Ukuran audio melebihi batas 25 MB." },
      { status: 413 },
    );
  }

  const language = formData.get("language");
  if (typeof language !== "string" || !SUPPORTED_LANGUAGES.has(language)) {
    return Response.json(
      { error: "Bahasa tidak valid. Gunakan kode id atau en." },
      { status: 400 },
    );
  }

  const previousContextValue = formData.get("previousContext");
  if (
    previousContextValue !== null &&
    typeof previousContextValue !== "string"
  ) {
    return Response.json(
      { error: "Konteks transkrip sebelumnya harus berupa teks." },
      { status: 400 },
    );
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return Response.json(
      { error: "Layanan transkripsi belum dikonfigurasi." },
      { status: 500 },
    );
  }

  const previousContext = (previousContextValue ?? "").slice(
    -MAX_CONTEXT_LENGTH,
  );
  const prompt = createPrompt(language, previousContext);
  const requestInput = {
    audio,
    language,
    previousContext,
    apiKey,
  };

  let response: Response;
  let result: GroqTranscriptionResponse;
  try {
    ({ response, result } = await requestTranscription({
      ...requestInput,
      model: PRIMARY_MODEL,
    }));

    if (!response.ok && isModelUnavailable(response, result)) {
      ({ response, result } = await requestTranscription({
        ...requestInput,
        model: FALLBACK_MODEL,
      }));
    }
  } catch {
    return Response.json(
      { error: "Layanan transkripsi tidak dapat dijangkau saat ini." },
      { status: 502 },
    );
  }

  if (!response.ok) {
    const upstreamMessage =
      typeof result.error?.message === "string"
        ? result.error.message
        : `Permintaan ditolak dengan status ${response.status}.`;
    const status =
      response.status >= 400 && response.status < 500
        ? response.status
        : 502;
    return Response.json(
      { error: `Transkripsi gagal: ${upstreamMessage}` },
      { status },
    );
  }

  if (typeof result.text !== "string") {
    return Response.json(
      { error: "Layanan transkripsi tidak mengembalikan teks." },
      { status: 502 },
    );
  }

  const text = result.text.trim();
  if (
    hasLowConfidenceSegments(result.segments) ||
    isWhisperHallucination(text, prompt)
  ) {
    return Response.json({ text: "" });
  }

  return Response.json({ text });
}
