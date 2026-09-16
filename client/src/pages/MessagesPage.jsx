import { useEffect, useState, useRef } from 'react';
import { useSearchParams, useLocation, useNavigate } from 'react-router-dom';
import { Send, MessageSquare, User, Check, CheckCheck, RefreshCw, ArrowLeft, Phone, Calendar } from 'lucide-react';
import { getConversations, getMessages, sendMessage, startConversation } from '../api/messageApi';
import { useAuth } from '../contexts/AuthContext';
import EmptyState from '../components/EmptyState';

export default function MessagesPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();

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

  // Periodic polling for active conversation messages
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
    } catch (err) {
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
      // refresh conversation list for latest message preview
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
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-brand border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-ink flex items-center gap-2">
          <MessageSquare className="h-6 w-6 text-brand" /> Direct Messages & Service Chat
        </h1>
        <p className="text-xs text-muted mt-0.5">
          Communicate directly with local service providers and customers regarding appointment details.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 h-[600px] rounded-xl border border-border bg-card shadow-sm overflow-hidden">
        {/* Left Sidebar: Conversations List */}
        <div className="md:col-span-4 border-r border-border flex flex-col h-full bg-surface/40">
          <div className="p-4 border-b border-border flex items-center justify-between">
            <h2 className="font-bold text-ink text-sm">Conversations ({conversations.length})</h2>
            <button
              onClick={initChat}
              className="p-1.5 text-muted hover:text-ink rounded-lg hover:bg-surface"
              title="Refresh"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-border no-scrollbar">
            {conversations.length === 0 ? (
              <p className="p-6 text-center text-xs text-muted">No active conversations found.</p>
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
                    className={`p-4 cursor-pointer transition-colors flex items-start gap-3 ${
                      isSelected ? 'bg-brand/10 border-l-4 border-brand' : 'hover:bg-surface'
                    }`}
                  >
                    <div className="h-10 w-10 rounded-full bg-brand/10 text-brand font-bold flex items-center justify-center shrink-0 text-sm">
                      {otherPartyName?.[0] || 'U'}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="font-semibold text-ink text-sm truncate">{otherPartyName}</p>
                        {lastMsg && (
                          <span className="text-[10px] text-muted">
                            {new Date(lastMsg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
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

        {/* Right Area: Active Chat Window */}
        <div className="md:col-span-8 flex flex-col h-full bg-card">
          {activeConversation ? (
            <>
              {/* Participant Header */}
              <div className="p-4 border-b border-border flex items-center justify-between bg-surface/30">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-brand/10 text-brand font-bold flex items-center justify-center">
                    {(user?.role === 'PROVIDER'
                      ? activeConversation.customer?.name
                      : activeConversation.provider?.businessName)?.[0] || 'C'}
                  </div>
                  <div>
                    <h3 className="font-bold text-ink text-sm">
                      {user?.role === 'PROVIDER'
                        ? activeConversation.customer?.name
                        : activeConversation.provider?.businessName}
                    </h3>
                    <p className="text-xs text-muted">
                      {user?.role === 'PROVIDER' ? 'Customer' : 'Service Provider'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Message Thread */}
              <div className="flex-1 p-4 overflow-y-auto space-y-4 no-scrollbar">
                {loadingMessages ? (
                  <div className="py-10 text-center">
                    <div className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-brand border-t-transparent" />
                  </div>
                ) : messages.length === 0 ? (
                  <div className="py-12 text-center text-xs text-muted">
                    <p>No message history with this contact yet.</p>
                    <p className="mt-1">Send a message below to start chatting!</p>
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
                          className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm shadow-xs ${
                            isMine
                              ? 'bg-brand text-white rounded-br-none'
                              : 'bg-surface text-ink border border-border rounded-bl-none'
                          }`}
                        >
                          <p className="whitespace-pre-wrap leading-relaxed">{msg.body}</p>
                        </div>
                        <span className="text-[10px] text-muted mt-1 px-1">
                          {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Send Form */}
              <form onSubmit={handleSend} className="p-4 border-t border-border flex items-center gap-2 bg-card">
                <input
                  type="text"
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  placeholder="Type your message..."
                  className="flex-1 rounded-lg border border-border px-4 py-2.5 text-sm text-ink bg-card focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
                />
                <button
                  type="submit"
                  disabled={sending || !messageInput.trim()}
                  className="rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand/90 transition-all disabled:opacity-50 flex items-center gap-1 shrink-0"
                >
                  <Send className="h-4 w-4" />
                  <span className="hidden sm:inline">Send</span>
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-muted">
              <MessageSquare className="h-12 w-12 text-border mb-3" />
              <p className="font-semibold text-ink text-base">Select a Conversation</p>
              <p className="text-xs text-muted mt-1 max-w-sm">
                Choose an existing chat contact from the sidebar or click "Message Provider" on any service listing.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
