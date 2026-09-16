import { useEffect, useState } from 'react';
import { Users, Shield, Search, UserCheck, UserX, RefreshCw, Filter } from 'lucide-react';
import api from '../../api/axios';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [actionLoading, setActionLoading] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, roleFilter]);

  async function fetchUsers() {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({ page, limit: 20 });
      if (roleFilter !== 'ALL') params.append('role', roleFilter);
      if (search.trim()) params.append('q', search.trim());

      const { data } = await api.get(`/users?${params}`);
      setUsers(data.data?.items || data.data || []);
      setTotalPages(data.data?.pagination?.pages || 1);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load users.');
    } finally {
      setLoading(false);
    }
  }

  async function toggleUserActive(user) {
    setActionLoading(user.id);
    try {
      await api.patch(`/users/${user.id}/status`, { isActive: !user.isActive });
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, isActive: !u.isActive } : u))
      );
    } catch (err) {
      alert(err.response?.data?.message || 'Action failed.');
    } finally {
      setActionLoading(null);
    }
  }

  const roleColors = {
    CUSTOMER: 'bg-sky-50 text-sky-700',
    PROVIDER: 'bg-teal-50 text-teal-700',
    ADMIN: 'bg-violet-50 text-violet-700',
  };

  const filteredUsers = users.filter((u) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      u.fullName?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-ink flex items-center gap-2">
          <Users className="h-6 w-6 text-brand" />
          User Management
        </h1>
        <p className="text-sm text-muted mt-0.5">View and manage all registered users on the platform.</p>
      </div>

      {/* Filter bar */}
      <div className="mb-5 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchUsers()}
            placeholder="Search by name or email…"
            className="w-full rounded-lg border border-border bg-white py-2 pl-9 pr-4 text-sm text-ink focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
          />
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-border bg-white p-1">
          {['ALL', 'CUSTOMER', 'PROVIDER', 'ADMIN'].map((r) => (
            <button
              key={r}
              onClick={() => { setRoleFilter(r); setPage(1); }}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                roleFilter === r ? 'bg-brand text-white' : 'text-muted hover:text-ink hover:bg-surface'
              }`}
            >
              {r === 'ALL' ? 'All Roles' : r.charAt(0) + r.slice(1).toLowerCase()}
            </button>
          ))}
        </div>

        <button
          onClick={fetchUsers}
          className="flex items-center gap-1.5 rounded-lg border border-border bg-white px-3 py-2 text-sm text-muted hover:text-ink transition-colors"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-border bg-white card-shadow">
        {loading ? (
          <div className="py-16 text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-brand border-t-transparent" />
            <p className="mt-3 text-sm text-muted">Loading users…</p>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="py-16 text-center">
            <Users className="mx-auto h-10 w-10 text-border mb-3" />
            <p className="text-sm text-muted">No users found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-surface text-left text-xs font-semibold text-muted uppercase tracking-wide">
                  <th className="px-5 py-3">User</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-surface/50 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-brand/10 text-brand text-xs font-bold flex items-center justify-center shrink-0">
                          {(u.fullName || u.email || 'U')[0].toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-ink truncate">{u.fullName || '—'}</p>
                          <p className="text-xs text-muted truncate">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${roleColors[u.role] || 'bg-surface text-muted'}`}>
                        {u.role === 'ADMIN' && <Shield className="h-3 w-3 mr-1" />}
                        {u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-muted text-xs">{u.phone || '—'}</td>
                    <td className="px-4 py-3.5 text-muted text-xs">
                      {new Date(u.createdAt).toLocaleDateString('en-NP', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="px-4 py-3.5">
                      {u.isActive !== false ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 pulse-dot" />
                          Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-red-600">
                          <span className="h-1.5 w-1.5 rounded-full bg-red-400" />
                          Suspended
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      {u.role !== 'ADMIN' && (
                        <button
                          onClick={() => toggleUserActive(u)}
                          disabled={actionLoading === u.id}
                          className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-50 ${
                            u.isActive !== false
                              ? 'bg-red-50 text-red-700 hover:bg-red-100 border border-red-200'
                              : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200'
                          }`}
                        >
                          {u.isActive !== false ? (
                            <><UserX className="h-3.5 w-3.5" /> Suspend</>
                          ) : (
                            <><UserCheck className="h-3.5 w-3.5" /> Restore</>
                          )}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-4 flex items-center justify-end gap-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-muted hover:text-ink disabled:opacity-40 transition-colors"
          >
            Previous
          </button>
          <span className="text-xs text-muted">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-muted hover:text-ink disabled:opacity-40 transition-colors"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
