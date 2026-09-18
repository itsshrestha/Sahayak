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
        // Stop polling when the API rate-limits this client.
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
      // handle error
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
        onClick={() => setOpen(!open)}
        className="relative rounded-lg p-2 text-muted hover:text-ink hover:bg-surface transition-colors focus:outline-none"
        title="Notifications"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white ring-2 ring-card">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl bg-card border border-border p-4 shadow-xl z-50 space-y-3">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h3 className="font-bold text-ink text-sm flex items-center gap-1.5">
              <Bell className="h-4 w-4 text-brand" /> Notifications
              {unreadCount > 0 && (
                <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-semibold">
                  {unreadCount} new
                </span>
              )}
            </h3>

            {unreadCount > 0 && (
              <button
                onClick={(e) => handleMarkRead('ALL', e)}
                className="text-xs text-brand hover:underline font-medium flex items-center gap-1"
              >
                <CheckCheck className="h-3.5 w-3.5" /> Mark all read
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-border no-scrollbar">
            {notifications.length === 0 ? (
              <p className="py-6 text-center text-xs text-muted">No notifications yet.</p>
            ) : (
              notifications.map((notif) => (
                <div
                  key={notif.id}
                  onClick={() => handleNotificationClick(notif)}
                  className={`py-3 px-2 cursor-pointer rounded-lg transition-colors flex items-start justify-between gap-3 ${
                    !notif.isRead ? 'bg-brand/5 font-medium' : 'hover:bg-surface'
                  }`}
                >
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-ink">{notif.title}</p>
                    <p className="text-xs text-muted line-clamp-2">{notif.message}</p>
                    <p className="text-[10px] text-muted">
                      {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>

                  {!notif.isRead && (
                    <span className="h-2 w-2 rounded-full bg-brand shrink-0 mt-1" />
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
