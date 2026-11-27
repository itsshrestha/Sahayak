import { useEffect, useState } from 'react';
import { Users, Shield, Search, UserCheck, UserX, RefreshCw } from 'lucide-react';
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
    CUSTOMER: 'bg-surface text-ink-secondary border-border',
    PROVIDER: 'bg-brand-soft text-brand-dark border-brand/20',
    ADMIN: 'bg-amber-50 text-amber-800 border-amber-200',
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
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-medium text-ink">User management</h1>
        <p className="text-sm text-muted mt-1">
          View and manage registered accounts across the platform.
        </p>
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[220px]">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted pointer-events-none"
            strokeWidth={1.5}
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchUsers()}
            placeholder="Search by name or email"
            className="h-9 w-full rounded-lg border border-border-strong bg-card pl-9 pr-4 text-sm text-ink placeholder:text-muted focus:border-brand focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-border bg-card p-1">
          {['ALL', 'CUSTOMER', 'PROVIDER', 'ADMIN'].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => {
                setRoleFilter(r);
                setPage(1);
              }}
              className={`rounded-md px-3 py-1 text-xs font-medium transition-colors duration-150 ${
                roleFilter === r
                  ? 'bg-brand text-[#fdfbf7]'
                  : 'text-ink-secondary hover:text-ink hover:bg-surface'
              }`}
            >
              {r === 'ALL' ? 'All roles' : r.charAt(0) + r.slice(1).toLowerCase()}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={fetchUsers}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-strong bg-card px-3 text-xs font-medium text-ink-secondary hover:text-ink hover:bg-surface transition-colors duration-150"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} strokeWidth={1.5} />
          <span>Refresh</span>
        </button>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-border bg-card card-rest">
        {loading ? (
          <div className="py-16 text-center">
            <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-brand border-t-transparent" />
            <p className="mt-3 text-sm text-muted">Loading users…</p>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="py-16 text-center">
            <Users className="mx-auto h-8 w-8 text-border-strong mb-3" strokeWidth={1.5} />
            <p className="text-sm text-muted">No users found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-surface/60 text-left text-xs font-medium text-muted">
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
                  <tr key={u.id} className="hover:bg-surface/40 transition-colors duration-150">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-lg border border-border bg-surface text-ink font-mono text-xs font-medium flex items-center justify-center shrink-0">
                          {(u.fullName || u.email || 'U')[0].toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-ink truncate">{u.fullName || '—'}</p>
                          <p className="text-xs text-muted truncate">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${
                          roleColors[u.role] || 'bg-surface text-muted border-border'
                        }`}
                      >
                        {u.role === 'ADMIN' && <Shield className="h-3 w-3 mr-1" strokeWidth={1.5} />}
                        {u.role.charAt(0) + u.role.slice(1).toLowerCase()}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs tabular-nums text-muted">
                      {u.phone || '—'}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs tabular-nums text-muted">
                      {new Date(u.createdAt).toLocaleDateString('en-NP', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="px-4 py-3.5">
                      {u.isActive !== false ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#15803d]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#16a34a]" />
                          Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700">
                          <span className="h-1.5 w-1.5 rounded-full bg-red-600" />
                          Suspended
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      {u.role !== 'ADMIN' && (
                        <button
                          type="button"
                          onClick={() => toggleUserActive(u)}
                          disabled={actionLoading === u.id}
                          className={`inline-flex h-8 items-center gap-1 rounded-lg px-3 text-xs font-medium transition-colors duration-150 disabled:opacity-50 ${
                            u.isActive !== false
                              ? 'bg-red-50 text-red-700 hover:bg-red-100 border border-red-200'
                              : 'bg-[#eef7f0] text-[#15803d] hover:bg-[#dcfce7] border border-[#bbf7d0]'
                          }`}
                        >
                          {u.isActive !== false ? (
                            <>
                              <UserX className="h-3.5 w-3.5" strokeWidth={1.5} />
                              <span>Suspend</span>
                            </>
                          ) : (
                            <>
                              <UserCheck className="h-3.5 w-3.5" strokeWidth={1.5} />
                              <span>Restore</span>
                            </>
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
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="h-8 rounded-lg border border-border-strong bg-card px-3 text-xs font-medium text-ink-secondary hover:text-ink disabled:opacity-40 transition-colors duration-150"
          >
            Previous
          </button>
          <span className="font-mono text-xs tabular-nums text-muted">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="h-8 rounded-lg border border-border-strong bg-card px-3 text-xs font-medium text-ink-secondary hover:text-ink disabled:opacity-40 transition-colors duration-150"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
