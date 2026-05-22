'use client';

import React from 'react';
import { X } from 'lucide-react';

interface AdminAddUserModalProps {
  showAddUserModal: boolean;
  setShowAddUserModal: (b: boolean) => void;
  handleAddUser: (e: React.FormEvent) => void;
  newUserData: { fullName: string; email: string; password?: string; role: string };
  setNewUserData: React.Dispatch<React.SetStateAction<{ fullName: string; email: string; password?: string; role: string }>>;
  addUserLoading: boolean;
}

export default function AdminAddUserModal({
  showAddUserModal,
  setShowAddUserModal,
  handleAddUser,
  newUserData,
  setNewUserData,
  addUserLoading,
}: AdminAddUserModalProps) {
  if (!showAddUserModal) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100 animate-scaleIn">
        <div className="bg-gradient-to-r from-orange-500 to-amber-500 px-6 py-4 flex items-center justify-between">
          <h3 className="text-lg font-bold text-white">Yeni Kullanıcı Ekle</h3>
          <button onClick={() => setShowAddUserModal(false)} className="text-white/80 hover:text-white transition">
            <X size={20} />
          </button>
        </div>
        <form onSubmit={handleAddUser} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5 ml-1">Ad Soyad</label>
            <input
              type="text"
              required
              value={newUserData.fullName}
              onChange={(e) => setNewUserData({ ...newUserData, fullName: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 focus:border-orange-400 focus:bg-white focus:outline-none transition-all text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5 ml-1">E-posta</label>
            <input
              type="email"
              required
              value={newUserData.email}
              onChange={(e) => setNewUserData({ ...newUserData, email: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 focus:border-orange-400 focus:bg-white focus:outline-none transition-all text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5 ml-1">Şifre</label>
            <input
              type="password"
              required
              placeholder="••••••••"
              value={newUserData.password || ''}
              onChange={(e) => setNewUserData({ ...newUserData, password: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 focus:border-orange-400 focus:bg-white focus:outline-none transition-all text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5 ml-1">Rol</label>
            <select
              value={newUserData.role}
              onChange={(e) => setNewUserData({ ...newUserData, role: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 focus:border-orange-400 focus:bg-white focus:outline-none transition-all text-sm font-semibold"
            >
              <option value="USER">👤 Standart Kullanıcı</option>
              <option value="ADMIN">👑 Yönetici (Admin)</option>
            </select>
          </div>
          <div className="pt-2">
            <button
              type="submit"
              disabled={addUserLoading}
              className="w-full py-3 rounded-xl bg-orange-600 text-white font-bold text-sm shadow-lg shadow-orange-100 hover:bg-orange-700 transition-all disabled:opacity-50"
            >
              {addUserLoading ? 'Ekleniyor...' : 'Kullanıcıyı Kaydet'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
