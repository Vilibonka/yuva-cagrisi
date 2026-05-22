'use client';

import React from 'react';
import { PlusSquare } from 'lucide-react';
import { AdminUser } from '@/services/adminService';

interface AdminUsersTabProps {
  users: AdminUser[];
  currentUser: { id: string } | null;
  actionLoading: string | null;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  toggleFreeze: (userId: string) => void;
  changeUserRole: (userId: string, role: string) => void;
  setShowAddUserModal: (b: boolean) => void;
  formatDate: (d: string) => string;
}

export default function AdminUsersTab({
  users,
  currentUser,
  actionLoading,
  searchQuery,
  setSearchQuery,
  toggleFreeze,
  changeUserRole,
  setShowAddUserModal,
  formatDate,
}: AdminUsersTabProps) {
  return (
    <div className="animate-fadeIn space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-4 mb-6">
        <div>
          <h2 className="text-xl font-black text-gray-900 tracking-tight">Kullanıcı Yönetimi</h2>
          <p className="text-sm text-gray-500 mt-0.5">Platformdaki kullanıcıları görüntüleyin veya dondurun.</p>
        </div>
        <div className="flex items-center gap-3 flex-1 justify-end min-w-[300px]">
          <div className="relative flex-1 max-w-xs">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              placeholder="Kullanıcı ara..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="block w-full rounded-2xl border border-gray-200 bg-white/50 pl-10 pr-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 transition-all focus:border-orange-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-orange-100"
            />
          </div>
          <button
            onClick={() => setShowAddUserModal(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-white border border-orange-200 text-orange-600 text-sm font-bold shadow-sm hover:bg-orange-50 hover:border-orange-300 transition-all active:scale-95"
          >
            <PlusSquare className="w-4 h-4" /> Yeni Kullanıcı
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-gray-100 bg-white/60 backdrop-blur-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50/80 text-gray-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4 font-semibold">Ad Soyad</th>
                <th className="px-6 py-4 font-semibold">Email</th>
                <th className="px-6 py-4 font-semibold">Rol</th>
                <th className="px-6 py-4 font-semibold">Durum</th>
                <th className="px-6 py-4 font-semibold">Kayıt Tarihi</th>
                <th className="px-6 py-4 font-semibold">İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-orange-50/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-400 to-amber-400 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                        {u.fullName.charAt(0)}
                      </div>
                      <span className="font-semibold text-gray-800">{u.fullName}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-500">{u.email}</td>
                  <td className="px-6 py-4">
                    <select
                      value={u.role}
                      disabled={actionLoading === u.id || u.id === currentUser?.id}
                      onChange={(e) => changeUserRole(u.id, e.target.value)}
                      className="bg-transparent border-none text-[10px] font-bold focus:ring-0 cursor-pointer p-0 text-blue-700 uppercase tracking-wider outline-none"
                    >
                      <option value="USER">👤 Kullanıcı</option>
                      <option value="ADMIN">👑 Admin</option>
                    </select>
                  </td>
                  <td className="px-6 py-4">
                    {u.isActive ? (
                      <span className="flex items-center gap-1.5 text-emerald-600 text-xs font-semibold">
                        <span className="w-2 h-2 rounded-full bg-emerald-500" /> Aktif
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5 text-red-500 text-xs font-semibold">
                        <span className="w-2 h-2 rounded-full bg-red-500" /> Donduruldu
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-gray-400 text-xs">{formatDate(u.createdAt)}</td>
                  <td className="px-6 py-4">
                    {u.role !== 'ADMIN' && (
                      <button
                        onClick={() => toggleFreeze(u.id)}
                        disabled={actionLoading === u.id}
                        className={`text-xs font-bold px-3.5 py-1.5 rounded-lg border transition-all disabled:opacity-50 ${
                          u.isActive
                            ? 'border-red-200 text-red-600 hover:bg-red-50'
                            : 'border-emerald-200 text-emerald-600 hover:bg-emerald-50'
                        }`}
                      >
                        {actionLoading === u.id ? '...' : u.isActive ? 'Dondur' : 'Aktifleştir'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-400 text-sm">
                    Kullanıcı bulunamadı.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
