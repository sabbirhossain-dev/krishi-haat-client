"use client";

import Link from "next/link";
import { useState } from "react";
import { Sparkles, Send, Bot, User as UserIcon } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/components/providers/AppProviders";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface ChatMessage {
  role: "user" | "assistant";
  text: string;
}

const SAMPLE_PROMPTS = [
  "I need 10 kg of good mango from Rajshahi",
  "Which aromatic rice batches are open right now?",
  "Recommend pure honey under 900 BDT per kg",
];

export default function AIAssistantPage() {
  const { user, loading } = useAuth();
  const [prompt, setPrompt] = useState("");
  const [thinking, setThinking] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      text: "Assalamu Alaikum! I am the KrishiHaat Harvest Assistant powered by Google Gemini. Ask me about available mangoes, lychees, aromatic rice, honey, or river fish currently open for pre-order!",
    },
  ]);

  const sendPrompt = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed) return;

    setMessages((prev) => [...prev, { role: "user", text: trimmed }]);
    setPrompt("");
    setThinking(true);

    try {
      const res = await apiFetch<{ data: { reply: string } }>("/api/ai/assistant", {
        method: "POST",
        auth: true,
        body: JSON.stringify({ prompt: trimmed }),
      });
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: res.data.reply },
      ]);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "AI assistant could not respond right now.";
      toast.error(msg);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: `⚠️ ${msg}` },
      ]);
    } finally {
      setThinking(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Card>
        <CardHeader className="border-b border-border">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 text-primary">
              <Sparkles className="h-5 w-5" />
            </span>
            <div>
              <CardTitle>KrishiHaat AI Harvest Assistant</CardTitle>
              <CardDescription>
                Powered by Google Gemini using live open harvest batches from our database
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-5 space-y-5">
          {!loading && (!user || user.role !== "user") ? (
            <div className="rounded-xl border border-border bg-muted/50 p-6 text-center space-y-3">
              <p className="text-sm font-medium text-foreground">
                {!user
                  ? "Please sign in as a Buyer to chat with the AI Harvest Assistant."
                  : "The AI Harvest Assistant is tailored for Buyers. Browse open batches anytime!"}
              </p>
              {!user && (
                <Link href="/login?callbackUrl=/ai-assistant">
                  <Button>Sign In to Chat</Button>
                </Link>
              )}
            </div>
          ) : (
            <>
              <div className="flex flex-wrap gap-2">
                {SAMPLE_PROMPTS.map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    disabled={thinking}
                    onClick={() => sendPrompt(sample)}
                    className="rounded-full border border-border bg-muted/60 px-3 py-1.5 text-xs font-medium hover:border-primary hover:text-primary transition-colors cursor-pointer"
                  >
                    {sample}
                  </button>
                ))}
              </div>

              <div className="h-[380px] overflow-y-auto space-y-4 rounded-2xl border border-border bg-background p-4">
                {messages.map((m, idx) => (
                  <div
                    key={idx}
                    className={`flex gap-3 ${
                      m.role === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    {m.role === "assistant" && (
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                        <Bot className="h-4 w-4" />
                      </span>
                    )}
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                        m.role === "user"
                          ? "bg-primary text-primary-foreground"
                          : "bg-card border border-border text-foreground"
                      }`}
                    >
                      {m.text}
                    </div>
                    {m.role === "user" && (
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent/20 text-accent">
                        <UserIcon className="h-4 w-4" />
                      </span>
                    )}
                  </div>
                ))}

                {thinking && (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Bot className="h-4 w-4 animate-pulse text-primary" />
                    <span>Harvest Assistant is checking live batches...</span>
                  </div>
                )}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendPrompt(prompt);
                }}
                className="flex gap-2"
              >
                <Input
                  placeholder="Ask about mangoes, lychees, rice, honey, or districts..."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  disabled={thinking}
                />
                <Button type="submit" disabled={thinking || !prompt.trim()}>
                  <Send className="h-4 w-4" />
                  Send
                </Button>
              </form>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
