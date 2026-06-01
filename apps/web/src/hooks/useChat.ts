import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import api from '@/lib/api';
import { ChatMessage } from '@/types';
import { useAuthStore } from '@/store/auth';

export function useChat(roomId: string) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sending, setSending] = useState(false);
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  const user = useAuthStore((s) => s.user);

  // Load history
  useEffect(() => {
    api.get(`/rooms/${roomId}/chat`).then(({ data }) => {
      setMessages(data.messages ?? []);
    });
  }, [roomId]);

  // Subscribe to realtime
  useEffect(() => {
    const channel = supabase
      .channel(`room:${roomId}`)
      .on('broadcast', { event: 'message' }, ({ payload }) => {
        setMessages((prev) => {
          if (prev.some((m) => m.id === (payload as ChatMessage).id)) return prev;
          return [...prev, payload as ChatMessage];
        });
      })
      .subscribe();

    channelRef.current = channel;
    return () => { supabase.removeChannel(channel); };
  }, [roomId]);

  const sendMessage = useCallback(
    async (content: string) => {
      if (!content.trim() || sending) return;
      setSending(true);
      try {
        const { data } = await api.post(`/rooms/${roomId}/chat`, { content });
        const msg: ChatMessage = data.message;

        // Broadcast to others via Supabase Realtime
        channelRef.current?.send({ type: 'broadcast', event: 'message', payload: msg });
        setMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]));
      } finally {
        setSending(false);
      }
    },
    [roomId, sending]
  );

  const isOwn = useCallback((msg: ChatMessage) => msg.user_id === user?.id, [user]);

  return { messages, sendMessage, sending, isOwn };
}
