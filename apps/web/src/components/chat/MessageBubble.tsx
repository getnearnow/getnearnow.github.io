import { ChatMessage } from '@/types';

interface Props {
  message: ChatMessage;
  isOwn: boolean;
}

export default function MessageBubble({ message, isOwn }: Props) {
  const time = new Date(message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div className={`flex flex-col ${isOwn ? 'items-end' : 'items-start'} gap-0.5`}>
      {!isOwn && (
        <span className="text-[10px] text-zinc-600 px-1">{message.display_name}</span>
      )}
      <div className={`max-w-[75%] px-3 py-2 rounded-2xl text-sm leading-relaxed break-words
        ${isOwn
          ? 'bg-green-400/15 text-green-100 rounded-tr-sm'
          : 'bg-[#232328] text-zinc-200 rounded-tl-sm'
        }`}
      >
        {message.content}
      </div>
      <span className="text-[10px] text-zinc-700 px-1">{time}</span>
    </div>
  );
}
