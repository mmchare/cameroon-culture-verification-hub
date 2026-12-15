import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { MessageCircle, Send, X } from "lucide-react";
import { askSiteChatbot } from "@/lib/chatbot.functions";
import { Button } from "@/components/ui/button";

type Message = { role: "user" | "assistant"; content: string };
const greeting: Message = {
  role: "assistant",
  content:
    "Bonjour ! Je peux vous renseigner sur les musées, les démarches et la vérification de documents.",
};
const suggestions = [
  "Comment déposer une demande ?",
  "Quels sont les frais d’ouverture ?",
  "Comment vérifier un document ?",
];

export function HomeChatbot() {
  const ask = useServerFn(askSiteChatbot);
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([greeting]);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const conversationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (conversationRef.current) {
      conversationRef.current.scrollTop = conversationRef.current.scrollHeight;
    }
  }, [messages, busy, open]);

  const send = async (value: string) => {
    const question = value.trim();
    if (!question || busy) return;
    const next = [...messages, { role: "user" as const, content: question }];
    setMessages(next);
    setDraft("");
    setError("");
    setBusy(true);
    try {
      const result = await ask({ data: { messages: next.slice(-10) } });
      if (result.error) {
        setError(result.error);
      } else {
        setMessages([...next, { role: "assistant", content: result.answer }]);
      }
    } catch {
      setError("Impossible d’envoyer votre question. Réessayez.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open && (
        <section
          role="dialog"
          aria-label="Assistant d’information"
          className="mb-3 flex h-[min(34rem,calc(100dvh-7rem))] w-[min(24rem,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-lg border border-border bg-card shadow-2xl"
        >
          <header className="flex items-center justify-between bg-ink px-4 py-3 text-ink-foreground">
            <div>
              <h2 className="font-display text-xl">Assistant patrimoine</h2>
              <p className="text-xs opacity-70">Questions sur le site et ses démarches</p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="text-ink-foreground hover:bg-ink-foreground/10 hover:text-ink-foreground"
              onClick={() => setOpen(false)}
              aria-label="Fermer l’assistant"
            >
              <X className="size-5" />
            </Button>
          </header>
          <div
            ref={conversationRef}
            className="flex-1 space-y-3 overflow-y-auto p-4"
            aria-live="polite"
          >
            {messages.map((message, index) => (
              <p
                key={`${index}-${message.role}`}
                className={`max-w-[90%] whitespace-pre-wrap rounded-lg px-3 py-2 text-sm leading-relaxed ${
                  message.role === "user"
                    ? "ml-auto bg-primary text-primary-foreground"
                    : "mr-auto bg-secondary text-secondary-foreground"
                }`}
              >
                {message.content}
              </p>
            ))}
            {messages.length === 1 && (
              <div className="flex flex-col items-start gap-2 pt-1">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => void send(suggestion)}
                    className="rounded-full border border-border px-3 py-1.5 text-left text-xs text-primary hover:bg-secondary"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}
            {busy && (
              <p className="text-sm text-muted-foreground">L’assistant prépare sa réponse…</p>
            )}
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
          </div>
          <form
            className="border-t border-border p-3"
            onSubmit={(event) => {
              event.preventDefault();
              void send(draft);
            }}
          >
            <div className="flex gap-2">
              <input
                aria-label="Votre question"
                autoComplete="off"
                maxLength={1_000}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="Écrivez votre question…"
                className="min-w-0 flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:border-primary"
              />
              <Button
                type="submit"
                size="icon"
                aria-label="Envoyer la question"
                disabled={busy || !draft.trim()}
              >
                <Send className="size-4" />
              </Button>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
              Les questions sont envoyées à Groq pour générer les réponses. Évitez les données
              personnelles ou confidentielles.
            </p>
          </form>
        </section>
      )}
      <Button
        size="lg"
        className="ml-auto flex rounded-full shadow-lg"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label={open ? "Fermer l’assistant" : "Poser une question"}
      >
        {open ? <X className="size-5" /> : <MessageCircle className="size-5" />}
        <span>{open ? "Fermer" : "Une question ?"}</span>
      </Button>
    </div>
  );
}
