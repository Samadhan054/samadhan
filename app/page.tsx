"use client";

import { useActionState, useCallback, useRef, useState } from "react";
import {
  AlignLeft,
  ArrowRight,
  BookOpen,
  FileText,
  Loader2,
  Paperclip,
  Upload,
  X,
  Zap,
} from "lucide-react";
import { useFormStatus } from "react-dom";
import { Sidebar } from "@/components/Sidebar";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { generateContent } from "@/app/actions";
import { cn } from "@/lib/utils";

/* ── Submit button lives inside <form> so useFormStatus works ── */
function SubmitButton({ mode }: { mode: "quiz" | "flashcard" }) {
  const { pending } = useFormStatus();
  const label = mode === "quiz" ? "Quiz" : "Flashcards";
  return (
    <Button
      type="submit"
      disabled={pending}
      className="w-full h-12 gap-2 text-base font-semibold shadow-lg hover:scale-[1.02] active:scale-100 transition-transform"
    >
      {pending ? (
        <>
          <Loader2 className="w-5 h-5 animate-spin" />
          Generating {label}…
        </>
      ) : (
        <>
          Generate {label}
          <ArrowRight className="w-5 h-5" />
        </>
      )}
    </Button>
  );
}

/* ── Accepted extensions badge ── */
const ACCEPTED = [".pdf", ".docx", ".txt", ".json"] as const;

export default function HomePage() {
  const [mode, setMode] = useState<"quiz" | "flashcard">("quiz");
  const [tab, setTab] = useState<"text" | "file">("text");
  const [fileName, setFileName] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const [state, formAction] = useActionState(generateContent, null);

  /* ── file helpers ── */
  function pickFile(file: File) {
    if (!fileRef.current) return;
    const dt = new DataTransfer();
    dt.items.add(file);
    fileRef.current.files = dt.files;
    setFileName(file.name);
    setTab("file");
  }

  function clearFile() {
    setFileName(null);
    if (fileRef.current) fileRef.current.value = "";
  }

  /* ── drag-and-drop ── */
  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);
  const onDragLeave = useCallback(() => setIsDragging(false), []);
  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) pickFile(file);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">
      {/* Sidebar — hidden on small screens */}
      <div className="hidden md:block shrink-0">
        <Sidebar />
      </div>

      {/* Main content */}
      <main className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 md:p-8 overflow-y-auto">
        {/* Hero */}
        <div className="text-center mb-8 sm:mb-10">
          <h1 className="text-4xl sm:text-5xl font-bold mb-2 tracking-tight">
            Quizzy AI
          </h1>
          <p className="text-muted-foreground text-base sm:text-lg">
            Turn any notes into a quiz or flashcards in seconds
          </p>
        </div>

        <form action={formAction} className="w-full max-w-4xl">
          <input type="hidden" name="mode" value={mode} />

          <Card className="w-full shadow-2xl border-none bg-card/50 backdrop-blur-sm">
            <CardContent className="p-4 sm:p-6 md:p-8">
              {/* Error banner */}
              {state?.error && (
                <div className="mb-5 flex items-start gap-3 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                  <span className="shrink-0 mt-0.5 text-base">⚠</span>
                  <span>{state.error}</span>
                </div>
              )}

              {/* Two-column layout: input | options */}
              <div className="flex flex-col lg:flex-row gap-5 lg:gap-8">

                {/* ── Left column: input area ── */}
                <div className="flex-1 min-w-0 flex flex-col gap-3">

                  {/* Tab switcher */}
                  <div className="flex gap-1 bg-muted/60 rounded-xl p-1 self-start w-full sm:w-auto">
                    {(["text", "file"] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setTab(t)}
                        className={cn(
                          "flex-1 sm:flex-none flex items-center justify-center gap-1.5 py-2 px-4 rounded-lg text-sm font-medium transition-all select-none",
                          tab === t
                            ? "bg-background shadow text-foreground"
                            : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {t === "text" ? (
                          <><AlignLeft className="w-4 h-4" /> Paste Text</>
                        ) : (
                          <><Upload className="w-4 h-4" /> Upload File</>
                        )}
                      </button>
                    ))}
                  </div>

                  {/* ── TEXT TAB ── */}
                  {tab === "text" && (
                    <div className="relative group flex-1">
                      <Textarea
                        name="notes"
                        placeholder="Paste your notes, article, or any text here…"
                        className="min-h-[260px] sm:min-h-[300px] w-full text-base leading-relaxed resize-none bg-background/50 border-2 border-dashed focus-visible:ring-primary/20 p-5 rounded-xl"
                      />
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-10 group-focus-within:opacity-0 transition-opacity">
                        <FileText className="w-16 h-16" />
                      </div>
                    </div>
                  )}

                  {/* ── FILE TAB ── */}
                  {tab === "file" && (
                    <>
                      <div
                        onDragOver={onDragOver}
                        onDragLeave={onDragLeave}
                        onDrop={onDrop}
                        onClick={() => !fileName && fileRef.current?.click()}
                        className={cn(
                          "flex-1 min-h-[260px] sm:min-h-[300px] border-2 border-dashed rounded-xl flex flex-col items-center justify-center gap-4 transition-all",
                          !fileName && "cursor-pointer",
                          isDragging
                            ? "border-primary bg-primary/5 scale-[1.01]"
                            : fileName
                            ? "border-border bg-background/50"
                            : "border-border bg-background/50 hover:border-primary/60 hover:bg-primary/[0.025]"
                        )}
                      >
                        {fileName ? (
                          /* File selected state */
                          <>
                            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
                              <FileText className="w-8 h-8 text-primary" />
                            </div>
                            <div className="text-center px-6">
                              <p className="font-semibold text-foreground break-all line-clamp-2 max-w-[260px] sm:max-w-sm">
                                {fileName}
                              </p>
                              <p className="text-sm text-muted-foreground mt-1">
                                File ready — click Generate to proceed
                              </p>
                            </div>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={(e) => { e.stopPropagation(); clearFile(); }}
                              className="gap-2"
                            >
                              <X className="w-3.5 h-3.5" />
                              Remove file
                            </Button>
                          </>
                        ) : (
                          /* Empty drop zone */
                          <>
                            <div className={cn(
                              "w-16 h-16 rounded-2xl flex items-center justify-center transition-colors",
                              isDragging ? "bg-primary/20" : "bg-muted"
                            )}>
                              <Upload className={cn(
                                "w-8 h-8 transition-colors",
                                isDragging ? "text-primary" : "text-muted-foreground"
                              )} />
                            </div>
                            <div className="text-center px-6">
                              <p className="font-medium text-foreground text-base">
                                {isDragging ? "Drop it here!" : "Drag & drop your file"}
                              </p>
                              <p className="text-sm text-muted-foreground mt-1">
                                or click the button below to browse
                              </p>
                            </div>
                            <div className="flex flex-wrap justify-center gap-1.5">
                              {ACCEPTED.map((ext) => (
                                <span
                                  key={ext}
                                  className="text-xs font-mono bg-muted px-2 py-0.5 rounded-md border text-muted-foreground"
                                >
                                  {ext}
                                </span>
                              ))}
                            </div>
                          </>
                        )}
                      </div>

                      {/* Browse button (below zone, only when no file) */}
                      {!fileName && (
                        <label htmlFor="file-upload" className="block">
                          <Button
                            type="button"
                            variant="outline"
                            className="w-full gap-2 pointer-events-none"
                            tabIndex={-1}
                          >
                            <Paperclip className="w-4 h-4" />
                            Browse files
                          </Button>
                        </label>
                      )}
                    </>
                  )}

                  {/* Hidden file input — always present so FormData includes it */}
                  <input
                    ref={fileRef}
                    type="file"
                    name="file"
                    accept=".pdf,.docx,.txt,.json"
                    className="hidden"
                    id="file-upload"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) { setFileName(f.name); setTab("file"); }
                    }}
                  />
                </div>

                {/* ── Right column: options panel ── */}
                <div className="w-full lg:w-56 xl:w-60 flex flex-col gap-5 lg:py-0">

                  {/* Mode */}
                  <div className="space-y-2">
                    <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                      Mode
                    </label>
                    <div className="grid grid-cols-2 lg:grid-cols-1 gap-2">
                      <Button
                        type="button"
                        variant={mode === "quiz" ? "default" : "outline"}
                        className="h-11 gap-2 text-sm font-medium border-2 transition-all"
                        onClick={() => setMode("quiz")}
                      >
                        <BookOpen className="w-4 h-4" />
                        Quiz
                      </Button>
                      <Button
                        type="button"
                        variant={mode === "flashcard" ? "default" : "outline"}
                        className="h-11 gap-2 text-sm font-medium border-2 hover:bg-primary hover:text-primary-foreground transition-all"
                        onClick={() => setMode("flashcard")}
                      >
                        <Zap className="w-4 h-4" />
                        Flashcard
                      </Button>
                    </div>
                  </div>

                  {/* Summary card */}
                  <div className="rounded-xl bg-muted/50 border p-4 space-y-2.5">
                    <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                      Summary
                    </p>
                    {[
                      { label: "Questions", value: "10" },
                      { label: "Mode", value: mode === "quiz" ? "Quiz" : "Flashcard" },
                      { label: "Source", value: tab === "text" ? "Text" : fileName ? "File" : "—" },
                    ].map(({ label, value }) => (
                      <div key={label} className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">{label}</span>
                        <span className="font-semibold truncate ml-2 max-w-[100px]" title={value}>
                          {value}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Generate button */}
                  <div className="mt-auto">
                    <SubmitButton mode={mode} />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </form>
      </main>
    </div>
  );
}
