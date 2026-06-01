import { useEffect, useRef, useState } from 'react';
import { Send } from 'lucide-react';
import { ChatMessage } from '@/types';
import MessageBubble from './MessageBubble';

interface Props {
  messages: ChatMessage[];
  onSend: (content: string) => Promise<void>;
  sending: boolean;
  isOwn: (msg: ChatMessage) => boolean;
  currentUserId: string;
}

const QUICK_REPLIES = [
  '5 min away',
  "I'm here, where are you?",
  'Running 10 min late',
  "Let's reschedule",
];

export default function ChatWindow({ messages, onSend, sending, isOwn }: Props) {
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);
  const [hideQuickReplies, setHideQuickReplies] = useState(false);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || sending) return;
    const content = input.trim();
    setInput('');
    await onSend(content);
  }

  async function sendQuick(text: string) {
    if (sending) return;
    setHideQuickReplies(true);
    await onSend(text);
  }

  return (
    <div className="flex flex-col h-full">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-2">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center py-10">
            <p className="text-zinc-600 text-xs">No messages yet.<br />Start the conversation.</p>
          </div>
        )}
        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} isOwn={isOwn(msg)} />
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Quick replies — only show if input is empty AND we haven't dismissed them */}
      {!hideQuickReplies && input.length === 0 && (
        <div className="border-t border-[#232328] px-4 py-2 flex gap-1.5 overflow-x-auto scrollbar-hide">
          {QUICK_REPLIES.map((reply) => (
            <button
              key={reply}
              type="button"
              onClick={() => sendQuick(reply)}
              disabled={sending}
              className="shrink-0 text-xs px-3 py-1.5 rounded-full bg-[#141416] border border-[#232328] text-zinc-400
                         hover:text-zinc-100 hover:border-zinc-700 disabled:opacity-40 transition-all duration-300 ease-hospitality"
            >
              {reply}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="border-t border-[#232328] px-4 py-3 bg-[#0a0a0b]">
        <form onSubmit={handleSend} className="flex items-center gap-2">
          <input
            type="text"
            className="input flex-1 text-sm py-2.5"
            placeholder="Message (ephemeral)…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={500}
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="w-10 h-10 rounded-xl bg-green-400 text-[#0a0a0b] flex items-center justify-center disabled:opacity-40 active:scale-95 transition-all"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
