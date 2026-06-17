import { createFileRoute } from "@tanstack/react-router";
import {
  queryOptions,
  useSuspenseQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import { listChatMessages, sendChatMessage, clearChat } from "@/lib/cyber.functions";
import { useRef, useEffect, useState } from "react";
import { Send, Trash2, Loader2, Shield, User, Sparkles } from "lucide-react";
import { toast } from "sonner";

const chatOpts = queryOptions({
  queryKey: ["chat"],
  queryFn: () => listChatMessages(),
});

export const Route = createFileRoute("/_authenticated/chat")({

  loader: ({ context: { queryClient } }) => queryClient.ensureQueryData(chatOpts),
  errorComponent: ({ error }) => (
    <div className="p-8 text-destructive font-mono">Erreur: {error.message}</div>
  ),
  component: ChatPage,
});

const SUGGESTIONS = [
  "Explique les incidents critiques en cours",
  "Que faire contre une exfiltration DNS ?",
  "Comment bloquer une attaque brute force SSH ?",
  "Résume l'état de sécurité global",
  "Quels sont les IOC à surveiller ?",
];

function ChatPage() {
  const { data } = useSuspenseQuery(chatOpts);
  const qc = useQueryClient();
  
  
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [data.messages]);

  const sendMut = useMutation({
    mutationFn: (content: string) => sendChatMessage({ content }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["chat"] }),
    onError: (e: Error) => toast.error(e.message),
  });

  const clearMut = useMutation({
    mutationFn: () => clearChat(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["chat"] });
      toast.success("Conversation effacée.");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const submit = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || sendMut.isPending) return;
    setInput("");
    sendMut.mutate(trimmed);
  };

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border bg-card px-6 py-3 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="grid h-8 w-8 place-items-center rounded-md bg-ember/15 border border-ember/25">
            <Shield className="h-4 w-4 text-ember" />
          </div>
          <div>
            <p className="text-sm font-semibold">CyberGPT</p>
            <p className="font-mono text-[10px] text-muted-foreground uppercase tracking-wider">
              Analyste SOC IA · {data.messages.length} messages
            </p>
          </div>
        </div>
        <button
          onClick={() => clearMut.mutate()}
          disabled={clearMut.isPending || data.messages.length === 0}
          className="flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs text-muted-foreground hover:bg-accent hover:text-foreground disabled:opacity-40 transition-colors"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Effacer
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-5 md:px-8 space-y-4">
        {/* Welcome if empty */}
        {data.messages.length === 0 && (
          <div className="mx-auto max-w-lg text-center py-12">
            <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-ember/15 border border-ember/25">
              <Sparkles className="h-7 w-7 text-ember" />
            </div>
            <h2 className="text-lg font-semibold mb-2">CyberGPT prêt</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Je suis votre analyste SOC IA. Posez-moi des questions sur vos
              incidents, les menaces en cours, ou demandez-moi un plan de réponse.
            </p>
          </div>
        )}

        {data.messages.map((m) => (
          <div
            key={m.id}
            className={`flex gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}
          >
            {/* Avatar */}
            <div
              className={`grid h-8 w-8 flex-shrink-0 place-items-center rounded-lg border ${
                m.role === "user"
                  ? "bg-surface border-border text-muted-foreground"
                  : "bg-ember/15 border-ember/25 text-ember"
              }`}
            >
              {m.role === "user" ? (
                <User className="h-4 w-4" />
              ) : (
                <Shield className="h-4 w-4" />
              )}
            </div>

            {/* Bubble */}
            <div
              className={`max-w-[78%] rounded-xl px-4 py-3 text-sm leading-relaxed ${
                m.role === "user"
                  ? "rounded-tr-sm bg-ember/15 border border-ember/20 text-foreground"
                  : "rounded-tl-sm bg-card border border-border text-foreground/90"
              }`}
            >
              <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">
                {m.content}
              </pre>
              <p className="mt-1.5 font-mono text-[9px] text-muted-foreground/60">
                {new Date(m.created_at).toLocaleTimeString("fr-FR")}
              </p>
            </div>
          </div>
        ))}

        {/* Thinking indicator */}
        {sendMut.isPending && (
          <div className="flex gap-3">
            <div className="grid h-8 w-8 flex-shrink-0 place-items-center rounded-lg border bg-ember/15 border-ember/25 text-ember">
              <Shield className="h-4 w-4" />
            </div>
            <div className="flex items-center gap-2 rounded-xl rounded-tl-sm bg-card border border-border px-4 py-3">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-ember" />
              <span className="font-mono text-xs text-muted-foreground">
                CyberGPT analyse…
              </span>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Suggestions */}
      {data.messages.length === 0 && (
        <div className="border-t border-border bg-surface/30 px-4 py-3 md:px-8">
          <p className="mb-2 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            Suggestions
          </p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => submit(s)}
                disabled={sendMut.isPending}
                className="rounded-md border border-border bg-card px-3 py-1.5 font-mono text-[11px] text-muted-foreground hover:border-ember/40 hover:text-ember hover:bg-ember/5 transition-all disabled:opacity-50"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="border-t border-border bg-card px-4 py-4 md:px-8 flex-shrink-0">
        <div className="flex gap-3">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                submit(input);
              }
            }}
            placeholder="Posez une question à CyberGPT… (Entrée pour envoyer)"
            disabled={sendMut.isPending}
            className="flex-1 rounded-lg border border-border bg-input px-4 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50 transition-all"
          />
          <button
            onClick={() => submit(input)}
            disabled={!input.trim() || sendMut.isPending}
            className="flex items-center gap-2 rounded-lg bg-ember px-4 py-2.5 text-sm font-semibold text-ember-foreground shadow-ember hover:opacity-90 disabled:opacity-40 transition-all"
          >
            {sendMut.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            <span className="hidden md:inline">Envoyer</span>
          </button>
        </div>
      </div>
    </div>
  );
}
