import { useEffect, useState, useRef } from 'react';
import { useSearchParams, useLocation } from 'react-router-dom';
import { Send, MessageSquare, RefreshCw } from 'lucide-react';
import { getConversations, getMessages, sendMessage, startConversation } from '../api/messageApi';
import { useAuth } from '../contexts/AuthContext';

export default function MessagesPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const location = useLocation();

  const activeProviderId = searchParams.get('providerId') || location.state?.providerId;

  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);

  const [messageInput, setMessageInput] = useState('');
  const [loadingConversations, setLoadingConversations] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const messagesEndRef = useRef(null);

  useEffect(() => {
    initChat();
  }, [activeProviderId]);

  useEffect(() => {
    if (!activeConversation) return;

    const interval = setInterval(() => {
      fetchMessages(activeConversation.id, true);
    }, 3000);

    return () => clearInterval(interval);
  }, [activeConversation]);

  async function initChat() {
    setLoadingConversations(true);
    setError('');

    try {
      let convs = await getConversations();

      if (activeProviderId && user?.role === 'CUSTOMER') {
        const targetConv = await startConversation(activeProviderId);
        convs = await getConversations();
        setActiveConversation(targetConv);
        fetchMessages(targetConv.id);
      } else if (convs.length > 0) {
        setActiveConversation(convs[0]);
        fetchMessages(convs[0].id);
      }

      setConversations(convs || []);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load conversations.');
    } finally {
      setLoadingConversations(false);
    }
  }

  async function fetchMessages(conversationId, silent = false) {
    if (!silent) setLoadingMessages(true);

    try {
      const res = await getMessages(conversationId);
      setMessages(res.data || []);
      if (!silent && res.conversation) {
        setActiveConversation(res.conversation);
      }
    } catch {
      if (!silent) setError('Failed to load chat messages.');
    } finally {
      if (!silent) setLoadingMessages(false);
    }
  }

  function handleSelectConversation(conv) {
    setActiveConversation(conv);
    fetchMessages(conv.id);
  }

  async function handleSend(e) {
    e.preventDefault();
    if (!messageInput.trim() || !activeConversation) return;

    const bodyText = messageInput.trim();
    setMessageInput('');
    setSending(true);

    try {
      const sentMsg = await sendMessage(activeConversation.id, bodyText);
      setMessages((prev) => [...prev, sentMsg]);
      scrollToBottom();
      const updatedConvs = await getConversations();
      setConversations(updatedConvs);
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Failed to send message.');
    } finally {
      setSending(false);
    }
  }

  function scrollToBottom() {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  }

  if (loadingConversations) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-20 text-center">
        <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-brand border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-6">
      <div className="mb-4">
        <h1 className="text-2xl font-medium text-ink">Messages</h1>
        <p className="text-xs text-muted mt-1">
          Coordinate appointment details directly with service providers and customers.
        </p>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-12 h-[600px] rounded-xl border border-border-strong bg-card card-rest overflow-hidden">
        {/* Conversations list */}
        <div className="md:col-span-4 border-r border-border flex flex-col h-full bg-surface/50">
          <div className="p-4 border-b border-border flex items-center justify-between">
            <h2 className="font-medium text-ink text-sm tabular-nums">
              Conversations ({conversations.length})
            </h2>
            <button
              type="button"
              onClick={initChat}
              className="flex h-8 w-8 items-center justify-center text-muted hover:text-ink rounded-lg hover:bg-surface transition-colors duration-150"
              title="Refresh"
              aria-label="Refresh conversations"
            >
              <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-border no-scrollbar">
            {conversations.length === 0 ? (
              <p className="p-6 text-center text-xs text-muted">No active conversations</p>
            ) : (
              conversations.map((conv) => {
                const isSelected = activeConversation?.id === conv.id;
                const isProviderRole = user?.role === 'PROVIDER';
                const otherPartyName = isProviderRole
                  ? conv.customer?.name
                  : conv.provider?.businessName || conv.provider?.user?.name;

                const lastMsg = conv.messages?.[0];

                return (
                  <div
                    key={conv.id}
                    onClick={() => handleSelectConversation(conv)}
                    className={`p-4 cursor-pointer transition-colors duration-150 flex items-start gap-3 ${
                      isSelected
                        ? 'bg-brand-soft border-l-2 border-brand'
                        : 'hover:bg-surface'
                    }`}
                  >
                    <div className="h-9 w-9 rounded-lg border border-border bg-card text-ink font-mono font-medium flex items-center justify-center shrink-0 text-xs">
                      {(otherPartyName || 'U').slice(0, 2).toUpperCase()}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-medium text-ink text-sm truncate">{otherPartyName}</p>
                        {lastMsg && (
                          <span className="font-mono text-xs tabular-nums text-muted shrink-0">
                            {new Date(lastMsg.createdAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted truncate mt-0.5">
                        {lastMsg ? lastMsg.body : 'No messages yet'}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Active chat */}
        <div className="md:col-span-8 flex flex-col h-full bg-card">
          {activeConversation ? (
            <>
              <div className="p-4 border-b border-border flex items-center justify-between bg-card">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-lg border border-border bg-surface text-ink font-mono font-medium text-xs flex items-center justify-center">
                    {(
                      (user?.role === 'PROVIDER'
                        ? activeConversation.customer?.name
                        : activeConversation.provider?.businessName) || 'C'
                    )
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-medium text-ink text-sm">
                      {user?.role === 'PROVIDER'
                        ? activeConversation.customer?.name
                        : activeConversation.provider?.businessName}
                    </h3>
                    <p className="text-xs text-muted">
                      {user?.role === 'PROVIDER' ? 'Customer' : 'Service provider'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex-1 p-4 overflow-y-auto space-y-4 no-scrollbar bg-canvas/40">
                {loadingMessages ? (
                  <div className="py-10 text-center">
                    <div className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-brand border-t-transparent" />
                  </div>
                ) : messages.length === 0 ? (
                  <div className="py-12 text-center text-xs text-muted">
                    <p>No message history yet.</p>
                    <p className="mt-1">Send a message below to start the conversation.</p>
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isMine = msg.senderId === user?.id;
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`max-w-[80%] rounded-xl px-4 py-2.5 text-sm ${
                            isMine
                              ? 'bg-brand text-[#fdfbf7] rounded-br-sm'
                              : 'bg-card text-ink border border-border rounded-bl-sm'
                          }`}
                        >
                          <p className="whitespace-pre-wrap leading-relaxed">{msg.body}</p>
                        </div>
                        <span className="font-mono text-xs tabular-nums text-muted mt-1 px-1">
                          {new Date(msg.createdAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              <form
                onSubmit={handleSend}
                className="p-4 border-t border-border flex items-center gap-2 bg-card"
              >
                <input
                  type="text"
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  placeholder="Write a message"
                  className="h-10 flex-1 rounded-lg border border-border-strong px-3.5 text-sm text-ink bg-card placeholder:text-muted focus:border-brand focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={sending || !messageInput.trim()}
                  className="h-10 rounded-lg bg-brand px-4 text-sm font-medium text-[#fdfbf7] hover:bg-brand-dark transition-colors duration-150 disabled:opacity-50 inline-flex items-center gap-1.5 shrink-0"
                >
                  <Send className="h-4 w-4" strokeWidth={1.5} />
                  <span className="hidden sm:inline">Send</span>
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-muted">
              <MessageSquare className="h-10 w-10 text-border-strong mb-3" strokeWidth={1.5} />
              <p className="font-medium text-ink text-base">Select a conversation</p>
              <p className="text-xs text-muted mt-1 max-w-sm">
                Choose a thread from the list or select Message provider on any listing.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
