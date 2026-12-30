export const STUDENT_MSG_MIN_NAME = 2;
export const STUDENT_MSG_MAX_NAME = 40;
export const STUDENT_MSG_MAX_TAG = 60;
export const STUDENT_MSG_MIN_BODY = 5;
export const STUDENT_MSG_MAX_BODY = 180;
export const STUDENT_MSG_COOLDOWN_MS = 300_000; // 5 menit

export const BLOCKED_URL_PATTERN =
  /(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|id|xyz|site|online|vip|top|me|ly|gg)\b)/i;

export const DEFAULT_BLOCKED_WORDS = [
  "anjing",
  "babi",
  "bangsat",
  "bajingan",
  "kontol",
  "memek",
  "ngentot",
  "jancok",
  "jancuk",
  "asu",
  "tolol",
  "goblok",
  "idiot",
  "slot",
  "gacor",
  "maxwin",
  "judol",
  "judi",
  "togel",
  "zeus",
  "scatter",
  "bokep",
  "porno",
] as const;

export const BLOCKED_WORDS_PATTERN = new RegExp(
  `\\b(${DEFAULT_BLOCKED_WORDS.join("|")})\\b`,
  "i"
);

export interface ValidatedStudentMessageInput {
  author_name: string;
  school_or_target: string | null;
  message: string;
}

export type ValidationResult =
  | { ok: true; value: ValidatedStudentMessageInput }
  | { ok: false; error: string };

export function cleanText(input: string): string {
  return input.replace(/\s+/g, " ").trim();
}

export function normalizeBlockedWord(input: string): string {
  return input.toLowerCase().replace(/\s+/g, " ").trim();
}

function escapeRegExp(literal: string): string {
  return literal.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Mengecek kecocokan kata atau frasa terlarang tambahan secara aman (anti-ReDoS)
 * dengan batas kata non-alfanumerik agar tidak memblokir kata normal secara keliru.
 */
export function containsCustomBlockedWord(
  text: string,
  customWords?: readonly string[]
): boolean {
  if (!customWords || customWords.length === 0) return false;
  const normalizedText = text.toLowerCase().replace(/\s+/g, " ");

  for (const rawWord of customWords) {
    const word = normalizeBlockedWord(rawWord);
    if (word.length < 2 || word.length > 40) continue;
    const escaped = escapeRegExp(word);
    const regex = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, "i");
    if (regex.test(normalizedText)) {
      return true;
    }
  }

  return false;
}

export function formatCooldownLabel(seconds: number): string {
  const safe = Math.max(0, Math.ceil(seconds));
  if (safe >= 60) {
    const mins = Math.floor(safe / 60);
    const secs = safe % 60;
    return secs > 0 ? `${mins} menit ${secs} detik` : `${mins} menit`;
  }
  return `${safe} detik`;
}

export function validateStudentMessageInput(
  raw: {
    author_name?: unknown;
    school_or_target?: unknown;
    message?: unknown;
  },
  extraBlockedWords?: readonly string[]
): ValidationResult {
  if (typeof raw.author_name !== "string" || typeof raw.message !== "string") {
    return { ok: false, error: "Format nama atau pesan tidak valid." };
  }
  if (
    raw.school_or_target !== undefined &&
    raw.school_or_target !== null &&
    typeof raw.school_or_target !== "string"
  ) {
    return { ok: false, error: "Format asal sekolah / prodi tidak valid." };
  }

  const name = cleanText(raw.author_name);
  const tag =
    typeof raw.school_or_target === "string"
      ? cleanText(raw.school_or_target)
      : "";
  const msg = cleanText(raw.message);

  if (name.length < STUDENT_MSG_MIN_NAME) {
    return {
      ok: false,
      error: `Nama minimal ${STUDENT_MSG_MIN_NAME} karakter ya.`,
    };
  }
  if (name.length > STUDENT_MSG_MAX_NAME) {
    return {
      ok: false,
      error: `Nama maksimal ${STUDENT_MSG_MAX_NAME} karakter.`,
    };
  }
  if (tag.length > STUDENT_MSG_MAX_TAG) {
    return {
      ok: false,
      error: `Asal sekolah / prodi maksimal ${STUDENT_MSG_MAX_TAG} karakter.`,
    };
  }
  if (msg.length < STUDENT_MSG_MIN_BODY) {
    return {
      ok: false,
      error: `Tulis pesan minimal ${STUDENT_MSG_MIN_BODY} karakter ya.`,
    };
  }
  if (msg.length > STUDENT_MSG_MAX_BODY) {
    return {
      ok: false,
      error: `Pesan maksimal ${STUDENT_MSG_MAX_BODY} karakter.`,
    };
  }

  const combined = `${name} ${tag} ${msg}`;
  if (BLOCKED_URL_PATTERN.test(combined)) {
    return {
      ok: false,
      error: "Pesan tidak boleh mengandung tautan atau alamat website.",
    };
  }
  if (
    BLOCKED_WORDS_PATTERN.test(combined) ||
    containsCustomBlockedWord(combined, extraBlockedWords)
  ) {
    return {
      ok: false,
      error:
        "Gunakan bahasa yang sopan dan positif ya untuk papan pesan calon maba.",
    };
  }

  return {
    ok: true,
    value: {
      author_name: name,
      school_or_target: tag.length > 0 ? tag : null,
      message: msg,
    },
  };
}
