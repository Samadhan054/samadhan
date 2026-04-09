"use server";

import { redirect } from "next/navigation";
import { generateQuizOrFlashcard } from "@/lib/ai";

// ─── File Text Extractors ─────────────────────────────────────────────────────

async function extractPdfText(buffer: Buffer): Promise<string> {
  const PDFParser = (await import("pdf2json")).default as unknown as new (
    context: null,
    verbosity: number
  ) => {
    on: (event: string, cb: (data: unknown) => void) => void;
    parseBuffer: (buf: Buffer) => void;
  };

  return new Promise((resolve, reject) => {
    const parser = new PDFParser(null, 1);

    parser.on("pdfParser_dataReady", (pdfData: unknown) => {
      try {
        const data = pdfData as {
          Pages: Array<{ Texts: Array<{ R: Array<{ T: string }> }> }>;
        };
        const text = data.Pages.map((page) =>
          page.Texts.map((t) => {
            try { return decodeURIComponent(t.R[0].T); }
            catch { return t.R[0].T; }
          }).join(" ")
        ).join("\n");
        resolve(text.trim());
      } catch (err) {
        reject(new Error("Failed to parse PDF content: " + String(err)));
      }
    });

    parser.on("pdfParser_dataError", (err: unknown) => {
      reject(new Error("PDF parse error: " + String(err)));
    });

    parser.parseBuffer(buffer);
  });
}

async function extractDocxText(buffer: Buffer): Promise<string> {
  const mammoth = (await import("mammoth")).default;
  const result = await mammoth.extractRawText({ buffer });
  return result.value.trim();
}

/** Tries to pull meaningful text from a JSON file.
 *  Handles: plain string, array-of-strings, object with known text keys,
 *  array-of-objects (joins their string values), or falls back to JSON.stringify. */
function extractJsonText(buffer: Buffer): string {
  const raw = buffer.toString("utf-8").trim();
  let parsed: unknown;

  try {
    parsed = JSON.parse(raw);
  } catch {
    // Not valid JSON — treat as plain text
    return raw;
  }

  // Plain string
  if (typeof parsed === "string") return parsed;

  // Array
  if (Array.isArray(parsed)) {
    // Array of strings
    if (parsed.every((x) => typeof x === "string")) {
      return (parsed as string[]).join("\n");
    }
    // Array of objects — extract all string values
    const lines = parsed.map((item) => {
      if (typeof item === "string") return item;
      if (item && typeof item === "object") {
        return Object.values(item as Record<string, unknown>)
          .filter((v) => typeof v === "string")
          .join(" ");
      }
      return "";
    }).filter(Boolean);
    if (lines.length > 0) return lines.join("\n");
  }

  // Object with well-known text keys
  if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
    const obj = parsed as Record<string, unknown>;
    const textKeys = ["text", "content", "notes", "body", "description", "data"];
    for (const key of textKeys) {
      if (typeof obj[key] === "string" && (obj[key] as string).length > 0) {
        return (obj[key] as string).trim();
      }
      if (Array.isArray(obj[key]) && (obj[key] as unknown[]).every((x) => typeof x === "string")) {
        return (obj[key] as string[]).join("\n");
      }
    }
    // Fall back to all string values in the object
    const allStrings = Object.entries(obj)
      .filter(([, v]) => typeof v === "string")
      .map(([k, v]) => `${k}: ${v}`)
      .join("\n");
    if (allStrings.length > 20) return allStrings;
  }

  // Last resort: stringify and annotate
  return JSON.stringify(parsed, null, 2);
}

async function extractTextFromFile(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const name = file.name.toLowerCase();

  if (name.endsWith(".pdf")) return extractPdfText(buffer);
  if (name.endsWith(".docx")) return extractDocxText(buffer);
  if (name.endsWith(".txt")) return buffer.toString("utf-8").trim();
  if (name.endsWith(".json")) return extractJsonText(buffer);

  throw new Error(
    `Unsupported file type: "${file.name}". Please upload a .pdf, .docx, .txt, or .json file.`
  );
}

// ─── Server Action ────────────────────────────────────────────────────────────

export async function generateContent(
  _prevState: { error: string } | null,
  formData: FormData
): Promise<{ error: string }> {
  const mode = (formData.get("mode") as "quiz" | "flashcard") ?? "quiz";
  const notesRaw = (formData.get("notes") as string | null) ?? "";
  const file = formData.get("file") as File | null;

  let text = notesRaw.trim();

  // File takes priority when one is attached
  if (file && file.size > 0) {
    try {
      text = await extractTextFromFile(file);
    } catch (err) {
      return { error: String(err) };
    }
  }

  if (!text) {
    return {
      error:
        "Please paste some notes in the text area, or upload a .pdf, .docx, .txt, or .json file.",
    };
  }

  if (text.length < 30) {
    return {
      error:
        "Your notes are too short. Please provide at least a paragraph of meaningful content.",
    };
  }

  let data: unknown;
  try {
    data = await generateQuizOrFlashcard(text, mode, 10);
  } catch (err) {
    return {
      error: "AI generation failed: " + String(err),
    };
  }

  const encoded = encodeURIComponent(JSON.stringify(data));
  redirect(`/${mode === "quiz" ? "quiz" : "flashcard"}?data=${encoded}`);
}
