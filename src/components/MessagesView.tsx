import { useMemo, useState, type FormEvent } from 'react';
import { Paperclip, Plus, Send, Users } from 'lucide-react';
import type { ConversationThread, StudentProfile } from '../types/hub';
import { formatShortDate } from '../utils/hubLogic';
import { Avatar, ModalDialog } from './ui/Common';

interface MessagesViewProps {
  conversations: ConversationThread[];
  activeConversationId: string | null;
  onSelectConversation: (id: string) => void;
  currentUser: StudentProfile;
  students: StudentProfile[];
  onSendMessage: (conversationId: string, text: string, attachmentName?: string) => void;
  onStartDirectChat: (peerName: string, peerSubtitle: string) => void;
}

export function MessagesView({
  conversations,
  activeConversationId,
  onSelectConversation,
  currentUser,
  students,
  onSendMessage,
  onStartDirectChat,
}: MessagesViewProps) {
  const [draft, setDraft] = useState('');
  const [attachmentName, setAttachmentName] = useState('');
  const [newChatOpen, setNewChatOpen] = useState(false);

  const activeThread = useMemo(
    () =>
      conversations.find((c) => c.id === activeConversationId) ??
      conversations[0] ??
      null,
    [conversations, activeConversationId],
  );

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!activeThread || (!draft.trim() && !attachmentName)) return;
    onSendMessage(
      activeThread.id,
      draft.trim() || `Shared attachment: ${attachmentName}`,
      attachmentName || undefined,
    );
    setDraft('');
    setAttachmentName('');
  };

  const handleAttach = (files: FileList | null) => {
    const file = files?.[0];
    if (file) setAttachmentName(file.name);
  };

  return (
    <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[560px]">
      {/* Conversation List */}
      <div className="md:col-span-4 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-800 flex flex-col">
        <div className="px-4 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Conversations
          </h2>
          <button
            type="button"
            onClick={() => setNewChatOpen(true)}
            aria-label="Start new conversation"
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA] hover:bg-[#1D4ED8]/10 rounded-md cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            New
          </button>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800 overflow-y-auto flex-1">
          {conversations.map((thread) => {
            const active = activeThread?.id === thread.id;
            const lastMsg = thread.messages[thread.messages.length - 1];
            return (
              <button
                key={thread.id}
                type="button"
                onClick={() => onSelectConversation(thread.id)}
                className={`w-full text-left px-4 py-3.5 flex items-start gap-3 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#1D4ED8]/[0.06] dark:bg-[#3B82F6]/10'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                }`}
              >
                {thread.kind === 'group' ? (
                  <div className="w-10 h-10 rounded-full shrink-0 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300">
                    <Users className="w-4 h-4" />
                  </div>
                ) : (
                  <Avatar name={thread.title} size="md" />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {thread.title}
                    </span>
                    {thread.unreadCount > 0 && (
                      <span className="font-mono text-[11px] font-semibold text-[#1D4ED8] dark:text-[#60A5FA] tabular-nums shrink-0">
                        {thread.unreadCount} new
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {lastMsg ? lastMsg.text : thread.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Thread */}
      <div className="md:col-span-8 flex flex-col">
        {activeThread ? (
          <>
            <div className="px-6 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {activeThread.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {activeThread.subtitle}
                  {activeThread.isDemo ? ' · Demo conversation' : ''}
                </p>
              </div>
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                {activeThread.participants.length} members
              </span>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {activeThread.messages.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-8">
                  Start the conversation by sending a message below.
                </p>
              ) : (
                activeThread.messages.map((msg) => {
                  const mine =
                    msg.senderId === currentUser.id || msg.senderName === currentUser.name;
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}
                    >
                      <span className="text-[11px] text-slate-400 mb-1">
                        {mine ? 'You' : msg.senderName} · {formatShortDate(msg.createdAt)}
                      </span>
                      <div
                        className={`max-w-[82%] px-4 py-2.5 rounded-xl text-sm leading-relaxed ${
                          mine
                            ? 'bg-[#1D4ED8] text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        <p>{msg.text}</p>
                        {msg.attachmentName && (
                          <p
                            className={`mt-1.5 text-xs font-mono inline-flex items-center gap-1 ${
                              mine ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            <Paperclip className="w-3 h-3" />
                            {msg.attachmentName}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <form
              onSubmit={handleSubmit}
              className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-2"
            >
              {attachmentName && (
                <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md px-3 py-1.5">
                  <span className="font-mono truncate">{attachmentName}</span>
                  <button
                    type="button"
                    onClick={() => setAttachmentName('')}
                    className="text-rose-600 dark:text-rose-400 ml-2 cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              )}
              <div className="flex items-center gap-2">
                <label className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0">
                  <Paperclip className="w-4 h-4" />
                  <input
                    type="file"
                    className="sr-only"
                    aria-label="Attach file"
                    onChange={(e) => handleAttach(e.target.files)}
                  />
                </label>
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={`Message ${activeThread.title}...`}
                  aria-label="Message text"
                  className="flex-1 px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer shrink-0"
                >
                  <Send className="w-4 h-4" />
                  Send
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-sm text-slate-500 p-8">
            Select a conversation to start messaging.
          </div>
        )}
      </div>

      {/* Start New Direct Chat Modal */}
      <ModalDialog
        open={newChatOpen}
        onClose={() => setNewChatOpen(false)}
        title="Start a Conversation"
        subtitle="Connect with classmates and project collaborators."
        maxWidth="md"
      >
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {students
            .filter((s) => s.id !== currentUser.id)
            .map((peer) => (
              <div key={peer.id} className="py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar name={peer.name} size="sm" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {peer.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {peer.department} · Sem {peer.semester}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onStartDirectChat(peer.name, `${peer.department} · Sem ${peer.semester}`);
                    setNewChatOpen(false);
                  }}
                  className="px-3 py-1.5 text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA] hover:bg-[#1D4ED8]/10 rounded-md cursor-pointer"
                >
                  Message
                </button>
              </div>
            ))}
        </div>
      </ModalDialog>
    </div>
  );
}
