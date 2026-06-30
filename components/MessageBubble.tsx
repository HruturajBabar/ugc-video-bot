import type { ChatMessage } from '@/lib/types';
import VideoCard from '@/components/VideoCard';

export default function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[85%] rounded-chat px-4 py-2.5 text-sm leading-relaxed ${
          isUser
            ? 'bg-coral text-ink'
            : 'border border-line bg-ink text-bone'
        } ${message.status === 'thinking' ? 'animate-pulse text-bone/50' : ''}`}
      >
        <p className="whitespace-pre-wrap">{message.text}</p>
        {message.video && <VideoCard video={message.video} />}
      </div>
    </div>
  );
}
