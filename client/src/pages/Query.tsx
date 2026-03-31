import { useSubmitQuery } from "@/hooks/use-queries";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { QueryResponseWithContext } from "@shared/routes";
import {
  Loader2, Search, Leaf, AlertCircle, Mic, MicOff, ImagePlus, X,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useRef, useState, useCallback } from "react";

// ─── Types ───────────────────────────────────────────────────────────────────
declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognition;
    webkitSpeechRecognition: new () => SpeechRecognition;
  }
}

// ─── Schema ──────────────────────────────────────────────────────────────────
const formSchema = z.object({
  queryText: z.string().min(3, "Please enter a valid query (min 3 chars)"),
});
type FormValues = z.infer<typeof formSchema>;

// ─── Component ───────────────────────────────────────────────────────────────
export default function QueryPage() {
  const submitQuery = useSubmitQuery();
  const result = submitQuery.data ?? null;

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(formSchema) });

  const queryText = watch("queryText") ?? "";

  // ── Voice state ────────────────────────────────────────────────────────────
  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  const toggleVoice = useCallback(() => {
    const SR = window.SpeechRecognition ?? window.webkitSpeechRecognition;
    if (!SR) {
      setVoiceError("Voice input is not supported in this browser. Try Chrome.");
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    setVoiceError(null);
    const recognition = new SR();
    recognition.lang = "en-IN";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);

    recognition.onresult = (e: SpeechRecognitionEvent) => {
      const transcript = Array.from(e.results)
        .map((r) => r[0].transcript)
        .join(" ");
      const current = queryText.trim();
      setValue("queryText", current ? `${current} ${transcript}` : transcript, {
        shouldValidate: true,
      });
    };

    recognition.onerror = (e: SpeechRecognitionErrorEvent) => {
      setVoiceError(`Voice error: ${e.error}`);
      setIsListening(false);
    };

    recognition.onend = () => setIsListening(false);

    recognitionRef.current = recognition;
    recognition.start();
  }, [isListening, queryText, setValue]);

  // ── Image state ────────────────────────────────────────────────────────────
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageName, setImageName] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImageName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      setImagePreview(reader.result as string);
      // Prepend image context to query text
      const note = `[Image attached: ${file.name}] `;
      const current = queryText.trimStart().replace(/^\[Image attached:.*?\]\s*/i, "");
      setValue("queryText", note + current, { shouldValidate: true });
    };
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setImagePreview(null);
    setImageName("");
    if (fileInputRef.current) fileInputRef.current.value = "";
    // Strip the image note from query
    const updated = queryText.replace(/^\[Image attached:.*?\]\s*/i, "").trim();
    setValue("queryText", updated, { shouldValidate: true });
  };

  // ── Submit ─────────────────────────────────────────────────────────────────
  const onSubmit = (data: FormValues) => {
    submitQuery.mutate(data);
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-muted/10 py-12 px-4">
      <div className="container-custom max-w-4xl">

        {/* Header */}
        <div className="text-center space-y-4 mb-12">
          <h1 className="text-3xl md:text-5xl font-heading font-bold text-primary">
            Ask an Expert Query
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Describe your crop issue, disease symptoms, or cultivation question.
            Our system will retrieve the most relevant expert advice.
          </p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-xl shadow-primary/5 border border-primary/10 overflow-hidden">
          <div className="p-1 bg-gradient-to-r from-primary via-secondary to-primary opacity-20 h-2" />

          <div className="p-6 md:p-10">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">

              {/* Textarea label + input bar */}
              <div className="space-y-3">
                <label className="text-sm font-semibold text-foreground ml-1 uppercase tracking-wider">
                  Your Question
                </label>

                {/* Input buttons row */}
                <div className="flex items-center gap-2 mb-1">
                  {/* Voice button */}
                  <button
                    type="button"
                    onClick={toggleVoice}
                    title={isListening ? "Stop listening" : "Speak your query"}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl border-2 font-medium text-sm transition-all
                      ${isListening
                        ? "border-red-400 bg-red-50 text-red-600 animate-pulse shadow-md shadow-red-100"
                        : "border-primary/30 bg-primary/5 text-primary hover:bg-primary/10 hover:border-primary/50"
                      }`}
                  >
                    {isListening ? (
                      <><MicOff className="w-4 h-4" /> Stop</>
                    ) : (
                      <><Mic className="w-4 h-4" /> Voice Input</>
                    )}
                  </button>

                  {/* Image upload button */}
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    title="Upload a photo of your crop issue"
                    className="flex items-center gap-2 px-4 py-2 rounded-xl border-2 border-primary/30 bg-primary/5 text-primary hover:bg-primary/10 hover:border-primary/50 font-medium text-sm transition-all"
                  >
                    <ImagePlus className="w-4 h-4" />
                    Upload Image
                  </button>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageChange}
                  />

                  {/* Listening indicator badge */}
                  <AnimatePresence>
                    {isListening && (
                      <motion.span
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        className="ml-1 text-xs text-red-500 font-semibold flex items-center gap-1"
                      >
                        <span className="inline-block w-2 h-2 rounded-full bg-red-500 animate-ping" />
                        Listening…
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>

                {/* Voice error */}
                {voiceError && (
                  <p className="text-amber-600 text-xs flex items-center gap-1 ml-1">
                    <AlertCircle className="w-3 h-3" /> {voiceError}
                  </p>
                )}

                {/* Image preview */}
                <AnimatePresence>
                  {imagePreview && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      className="flex items-center gap-3 p-3 rounded-xl border-2 border-primary/20 bg-primary/5"
                    >
                      <img
                        src={imagePreview}
                        alt="crop"
                        className="w-16 h-16 object-cover rounded-lg border border-primary/20 shadow-sm"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-primary truncate">{imageName}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Image attached — describe the issue below for best results
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={removeImage}
                        className="p-1.5 rounded-lg hover:bg-red-50 hover:text-red-500 text-muted-foreground transition-colors"
                        title="Remove image"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Textarea */}
                <div className="relative">
                  <textarea
                    {...register("queryText")}
                    placeholder="E.g., My cotton leaves are turning yellow and curling at the edges. What should I do?"
                    className="w-full min-h-[160px] p-6 rounded-xl border-2 border-muted bg-muted/10 text-lg placeholder:text-muted-foreground/50 focus:border-primary focus:ring-4 focus:ring-primary/10 focus:outline-none transition-all resize-y"
                  />
                  <div className="absolute bottom-4 right-4 text-muted-foreground/30 pointer-events-none">
                    <Leaf className="w-6 h-6" />
                  </div>
                </div>

                {errors.queryText && (
                  <p className="text-destructive text-sm flex items-center gap-1 mt-1 pl-1">
                    <AlertCircle className="w-4 h-4" />
                    {errors.queryText.message}
                  </p>
                )}
              </div>

              {/* Submit */}
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={submitQuery.isPending}
                  className="px-8 py-4 rounded-xl bg-primary text-primary-foreground font-bold text-lg shadow-lg shadow-primary/20 hover:shadow-xl hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none transition-all flex items-center gap-2"
                >
                  {submitQuery.isPending ? (
                    <><Loader2 className="animate-spin h-5 w-5" />Analyzing...</>
                  ) : (
                    <><Search className="h-5 w-5" />Get Answer</>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Results Section */}
        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mt-8 space-y-6"
            >
              <div className="bg-white rounded-2xl shadow-lg border border-border overflow-hidden">
                <div className="bg-primary/5 px-6 py-4 border-b border-primary/10 flex justify-between items-center flex-wrap gap-4">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                    <span className="font-semibold text-primary">Analysis Complete</span>
                  </div>
                  <div className="flex flex-wrap gap-3 text-sm items-center">
                    {result.relevanceScore != null && (
                      <span className="px-3 py-1 rounded-full bg-green-100 text-green-800 font-medium border border-green-200">
                        {result.relevanceScore}% Relevance Match
                      </span>
                    )}
                    {result.cropContext && (
                      <span className="px-3 py-1 rounded-full bg-orange-100 text-orange-800 font-medium border border-orange-200">
                        Context: {result.cropContext}
                      </span>
                    )}
                    {result.advisoryContext && (
                      <span className="px-3 py-1 rounded-full bg-sky-100 text-sky-800 font-medium border border-sky-200">
                        Real-time: {result.advisoryContext.weather ?? "—"}, {result.advisoryContext.soilMoisture ?? "—"}
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-8">
                  <h3 className="text-lg font-bold text-foreground mb-4">Recommended Solution:</h3>
                  <div className="prose prose-green max-w-none text-foreground/80 leading-relaxed bg-muted/10 p-6 rounded-xl border border-muted">
                    {(result.responseText || "")
                      .split("\n")
                      .filter((line) => line.trim())
                      .map((line, i) => (
                        <p key={i} className="mb-2 last:mb-0">{line}</p>
                      ))}
                    {!result.responseText && (
                      <p className="text-muted-foreground">No response text received.</p>
                    )}
                  </div>
                  <div className="mt-8 pt-6 border-t border-border flex justify-between items-center text-sm text-muted-foreground">
                    <span>Source: Agri-Helpline Database</span>
                    <span>ID: #{result.id}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
