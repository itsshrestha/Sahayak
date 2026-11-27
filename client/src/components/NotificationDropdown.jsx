import { useEffect, useState, useRef } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { getNotifications, markNotificationAsRead } from '../api/notificationApi';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function NotificationDropdown() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const dropdownRef = useRef(null);
  const pollTimeoutRef = useRef(null);
  const requestInFlightRef = useRef(false);
  const navigate = useNavigate();
  const { user } = useAuth();
  const rolePrefix = user?.role === 'PROVIDER' ? '/provider' : user?.role === 'ADMIN' ? '/admin' : '';

  useEffect(() => {
    let disposed = false;

    async function pollNotifications() {
      if (disposed || requestInFlightRef.current) return;

      requestInFlightRef.current = true;
      try {
        const res = await getNotifications({ limit: 10 });
        if (disposed) return;
        setNotifications(res.data || []);
        setUnreadCount(res.unreadCount || 0);
        pollTimeoutRef.current = setTimeout(pollNotifications, 10000);
      } catch (err) {
        if (err.response?.status !== 429 && !disposed) {
          pollTimeoutRef.current = setTimeout(pollNotifications, 30000);
        }
      } finally {
        requestInFlightRef.current = false;
      }
    }

    pollNotifications();
    return () => {
      disposed = true;
      clearTimeout(pollTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  async function handleMarkRead(id, e) {
    if (e) e.stopPropagation();
    try {
      await markNotificationAsRead(id);
    } catch {
      // Ignore error
    }
  }

  function handleNotificationClick(notif) {
    handleMarkRead(notif.id);
    setOpen(false);

    if (notif.type === 'NEW_MESSAGE') {
      navigate(`${rolePrefix}/messages`);
    } else if (notif.relatedEntityId) {
      navigate(`${rolePrefix}/bookings/${notif.relatedEntityId}`);
    } else {
      navigate(`${rolePrefix}/bookings`);
    }
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="relative flex h-9 w-9 items-center justify-center rounded-lg text-ink-secondary hover:text-ink hover:bg-surface transition-colors duration-150"
        title="Notifications"
        aria-label="Notifications"
      >
        <Bell className="h-4 w-4" strokeWidth={1.5} />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-md bg-brand px-1 font-mono text-[11px] font-medium tabular-nums text-[#fdfbf7] ring-2 ring-card">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl bg-card border border-border-strong p-4 popover-shadow z-50 space-y-3">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h3 className="text-sm font-semibold text-ink flex items-center gap-2">
              <span>Notifications</span>
              {unreadCount > 0 && (
                <span className="font-mono text-xs tabular-nums bg-brand-soft text-brand-dark border border-brand/20 px-2 py-0.5 rounded-md font-medium">
                  {unreadCount} new
                </span>
              )}
            </h3>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={(e) => handleMarkRead('ALL', e)}
                className="text-xs text-brand hover:underline font-medium flex items-center gap-1"
              >
                <CheckCheck className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Mark all read</span>
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-border no-scrollbar">
            {notifications.length === 0 ? (
              <p className="py-6 text-center text-xs text-muted">No notifications yet</p>
            ) : (
              notifications.map((notif) => (
                <div
                  key={notif.id}
                  onClick={() => handleNotificationClick(notif)}
                  className={`py-3 px-2 cursor-pointer rounded-lg transition-colors duration-150 flex items-start justify-between gap-3 ${
                    !notif.isRead ? 'bg-brand-soft/60' : 'hover:bg-surface'
                  }`}
                >
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-ink">{notif.title}</p>
                    <p className="text-xs text-ink-secondary line-clamp-2">{notif.message}</p>
                    <p className="font-mono text-xs tabular-nums text-muted">
                      {new Date(notif.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>

                  {!notif.isRead && (
                    <span className="h-2 w-2 rounded-full bg-brand shrink-0 mt-1.5" />
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
