import { useState, useEffect } from 'react';
import AppLayout from '../../components/AppLayout';
import { listAdminUsers, updateUserRole, updateUserStatus } from '../../api/adminService';
import { useToast } from '../../context/ToastContext';
import { LuUsers, LuSearch, LuShield, LuUser, LuCircleCheck, LuCircleX, LuLoaderCircle } from 'react-icons/lu';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState('');
  const [search, setSearch] = useState('');
  const { toast } = useToast();

  const fetchUsers = () => {
    setLoading(true);
    listAdminUsers(roleFilter, search)
      .then((data) => setUsers(data))
      .catch(() => toast('Failed to load users', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchUsers();
  }, [roleFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchUsers();
  };

  const handleRoleToggle = async (userId, currentRole) => {
    const newRole = currentRole === 'admin' ? 'farmer' : 'admin';
    try {
      await updateUserRole(userId, newRole);
      toast(`User role updated to ${newRole}`, 'success');
      fetchUsers();
    } catch (err) {
      toast(err.response?.data?.detail || 'Failed to update role', 'error');
    }
  };

  const handleStatusToggle = async (userId, currentStatus) => {
    try {
      await updateUserStatus(userId, !currentStatus);
      toast(`User status updated`, 'success');
      fetchUsers();
    } catch (err) {
      toast('Failed to update status', 'error');
    }
  };

  return (
    <AppLayout title="User Management" subtitle="View and manage accounts, roles, and status.">
      <div className="space-y-4">
        {/* Controls Bar */}
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between bg-loam-900/60 p-3 rounded-2xl border border-white/5">
          <form onSubmit={handleSearchSubmit} className="relative flex-1 w-full">
            <LuSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-loam-400" size={16} />
            <input
              type="text"
              placeholder="Search by name or email…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm bg-loam-950/80 border border-white/10 rounded-xl text-parchment-100 placeholder-loam-500 focus:outline-none focus:ring-1 focus:ring-sensor-500"
            />
          </form>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-3 py-2 text-xs bg-loam-950/80 border border-white/10 rounded-xl text-parchment-100 focus:outline-none"
            >
              <option value="">All Roles</option>
              <option value="farmer">Farmers Only</option>
              <option value="admin">Admins Only</option>
            </select>
          </div>
        </div>

        {/* Users Table */}
        <div className="card overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <LuLoaderCircle className="animate-spin text-sensor-500" size={28} />
            </div>
          ) : users.length === 0 ? (
            <div className="text-center py-12 text-loam-400 text-sm">
              No users found matching your search.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-white/5 text-loam-400 font-semibold border-b border-white/5">
                  <tr>
                    <th className="py-3 px-4">User</th>
                    <th className="py-3 px-4">Role</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Registered</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-parchment-200">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-white/[0.02]">
                      <td className="py-3 px-4">
                        <p className="font-semibold text-parchment-100">{u.full_name}</p>
                        <p className="text-loam-400 text-[11px]">{u.email}</p>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-semibold uppercase text-[10px] ${
                          u.role === 'admin' ? 'bg-purple-500/20 text-purple-300' : 'bg-sensor-500/20 text-sensor-300'
                        }`}>
                          {u.role === 'admin' ? <LuShield size={12} /> : <LuUser size={12} />}
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center gap-1 font-medium ${
                          u.is_active ? 'text-chloro-400' : 'text-alert-400'
                        }`}>
                          {u.is_active ? <LuCircleCheck size={13} /> : <LuCircleX size={13} />}
                          {u.is_active ? 'Active' : 'Disabled'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-loam-400 font-mono">
                        {u.created_at ? u.created_at.slice(0, 10) : 'N/A'}
                      </td>
                      <td className="py-3 px-4 text-right space-x-2">
                        <button
                          onClick={() => handleRoleToggle(u.id, u.role)}
                          className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-medium text-parchment-200 transition-colors"
                        >
                          Make {u.role === 'admin' ? 'Farmer' : 'Admin'}
                        </button>
                        <button
                          onClick={() => handleStatusToggle(u.id, u.is_active)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                            u.is_active ? 'bg-alert-500/10 text-alert-400 hover:bg-alert-500/20' : 'bg-chloro-500/10 text-chloro-400 hover:bg-chloro-500/20'
                          }`}
                        >
                          {u.is_active ? 'Deactivate' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
