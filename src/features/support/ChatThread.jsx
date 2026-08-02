import { useEffect, useRef, useState } from 'react';
import { formatTimeIST, formatDayIST } from '../../lib/datetime';

// Shared 1:1 threaded chat. `meType` is 'doctor' or 'admin' — messages from the
// viewer sit right (Obsidian), the other party left (Cloud Gray). Design system.
export default function ChatThread({ messages = [], meType, onSend, sending, disabled, emptyHint }) {
  const [text, setText] = useState('');
  const endRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages.length]);

  const submit = () => {
    const t = text.trim();
    if (!t || sending) return;
    onSend(t);
    setText('');
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex-1 space-y-3 overflow-y-auto px-1 py-2">
        {messages.length === 0 ? (
          <div className="flex h-full min-h-[40vh] flex-col items-center justify-center text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-tint/50 text-surgical-blue">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
            </div>
            <p className="text-sm text-charcoal">{emptyHint || 'No messages yet.'}</p>
          </div>
        ) : (
          messages.map((m, i) => {
            const mine = m.senderType === meType;
            const showDay = i === 0 || formatDayIST(m.createdAt) !== formatDayIST(messages[i - 1].createdAt);
            return (
              <div key={m._id || i}>
                {showDay && (
                  <div className="my-3 flex justify-center">
                    <span className="rounded-pill bg-cloud-gray px-3 py-0.5 text-[11px] font-medium text-slate">{formatDayIST(m.createdAt)}</span>
                  </div>
                )}
                <div className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[78%] rounded-2xl px-3.5 py-2.5 text-sm ${mine ? 'text-white' : 'bg-cloud-gray text-obsidian'}`}
                    style={mine ? { backgroundColor: '#091135' } : undefined}>
                    {!mine && <p className="mb-0.5 text-[11px] font-semibold text-surgical-blue">{m.senderType === 'admin' ? 'KnockMedic Support' : 'Doctor'}</p>}
                    {m.message && <p className="whitespace-pre-wrap break-words">{m.message}</p>}
                    {(m.attachments || []).map((a, ai) => (
                      <a key={ai} href={a.url} target="_blank" rel="noopener noreferrer"
                        className={`mt-1 block truncate text-xs underline ${mine ? 'text-white/80' : 'text-surgical-blue'}`}>
                        📎 {a.name || 'Attachment'}
                      </a>
                    ))}
                    <p className={`mt-1 text-[10px] ${mine ? 'text-white/50' : 'text-slate'}`}>{formatTimeIST(m.createdAt)}</p>
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={endRef} />
      </div>

      <div className="mt-2 flex items-end gap-2 border-t border-border pt-3">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(); } }}
          disabled={disabled}
          rows={1}
          placeholder={disabled ? 'This conversation is unavailable' : 'Type a message…'}
          className="max-h-32 min-h-[44px] flex-1 resize-y rounded-xl border border-[#e1e9f0] bg-white px-3.5 py-2.5 text-[15px] text-obsidian outline-none transition-colors placeholder:text-slate focus:border-[#0f77ff] disabled:bg-cloud-gray"
        />
        <button type="button" onClick={submit} disabled={disabled || sending || !text.trim()}
          className="rounded-pill px-5 py-2.5 text-sm font-semibold text-white shadow-md transition disabled:opacity-40"
          style={{ backgroundColor: '#091135' }}>
          {sending ? 'Sending…' : 'Send'}
        </button>
      </div>
    </div>
  );
}
