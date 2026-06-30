'use client';

import { useEffect, useRef, useState } from 'react';
import { v4 as uuid } from 'uuid';
import type { ChatMessage, ChatApiResponse } from '@/lib/types';
import MessageBubble from '@/components/MessageBubble';

const STARTER: ChatMessage = {
  id: 'starter',
  role: 'bot',
  text: "Send me a product link and I'll cut you a UGC-style video for it. Or just say hi.",
};

export default function Chat() {
  const [messages, setMessages] = useState<ChatMessage[]>([STARTER]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  async function send() {
    const text = input.trim();
    if (!text || busy) return;

    const userMsg: ChatMessage = { id: uuid(), role: 'user', text };
    const thinkingId = uuid();
    setMessages((m) => [
      ...m,
      userMsg,
      { id: thinkingId, role: 'bot', text: 'thinking…', status: 'thinking' },
    ]);
    setInput('');
    setBusy(true);

    try {
      const history = [...messages, userMsg].map((m) => ({ role: m.role, text: m.text }));
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history }),
      });

      if (!res.ok) throw new Error(`API error ${res.status}`);
      const data: ChatApiResponse = await res.json();

      setMessages((m) =>
        m.map((msg) =>
          msg.id === thinkingId
            ? { ...msg, text: data.reply, video: data.video, status: 'done' }
            : msg
        )
      );
    } catch (err) {
      setMessages((m) =>
        m.map((msg) =>
          msg.id === thinkingId
            ? {
                ...msg,
                text: "Something broke putting that together. Mind trying again, or with a different link?",
                status: 'error',
              }
            : msg
        )
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-chat border border-line bg-panel">
      <header className="flex items-center gap-2 border-b border-line px-5 py-4">
        <span className="h-2.5 w-2.5 rounded-full bg-coral" />
        <h1 className="font-display text-lg font-bold tracking-tight">UGC Bot</h1>
        <span className="ml-auto font-mono text-[11px] uppercase tracking-wider text-bone/40">
          link in → clip out
        </span>
      </header>

      <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-5 sm:px-5">
        {messages.map((m) => (
          <MessageBubble key={m.id} message={m} />
        ))}
      </div>

      <div className="border-t border-line p-3 sm:p-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
          className="flex items-end gap-2"
        >
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            placeholder="Paste a product URL, or just say hi…"
            rows={1}
            className="max-h-32 flex-1 resize-none rounded-xl border border-line bg-ink px-4 py-3 text-sm text-bone placeholder:text-bone/30 focus:border-coral focus:outline-none"
          />
          <button
            type="submit"
            disabled={busy || !input.trim()}
            className="rounded-xl bg-coral px-4 py-3 text-sm font-semibold text-ink transition disabled:cursor-not-allowed disabled:opacity-30"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
