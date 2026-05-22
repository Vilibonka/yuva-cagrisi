'use client';

import React from 'react';
import { AdminUser, AdminPost, AdminReport } from '@/services/adminService';

interface AdminOverviewTabProps {
  users: AdminUser[];
  posts: AdminPost[];
  reports: AdminReport[];
  openReports: number;
  activeUsers: number;
  setActiveTab: (tab: 'OVERVIEW' | 'USERS' | 'REPORTS' | 'POSTS') => void;
  formatDate: (d: string) => string;
}

export default function AdminOverviewTab({
  users,
  posts,
  reports,
  openReports,
  activeUsers,
  setActiveTab,
  formatDate,
}: AdminOverviewTabProps) {
  return (
    <div className="animate-fadeIn space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Toplam Kullanıcı', value: users.length, icon: '👥', color: 'from-blue-500 to-blue-600', bg: 'bg-blue-50' },
          { label: 'Toplam İlan', value: posts.length, icon: '🐾', color: 'from-orange-500 to-orange-600', bg: 'bg-orange-50' },
          { label: 'Aktif Kullanıcı', value: activeUsers, icon: '✅', color: 'from-emerald-500 to-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Açık Şikayet', value: openReports, icon: '🚨', color: 'from-red-500 to-red-600', bg: 'bg-red-50' },
        ].map((card) => (
          <div key={card.label} className={`${card.bg} rounded-2xl p-5 border border-white/60 hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5`}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-2xl">{card.icon}</span>
              <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${card.color} flex items-center justify-center`}>
                <span className="text-white text-xs font-bold">{card.value}</span>
              </div>
            </div>
            <p className="text-2xl font-black text-gray-900">{card.value}</p>
            <p className="text-xs text-gray-500 font-medium mt-1">{card.label}</p>
          </div>
        ))}
      </div>

      {/* Quick recent reports */}
      <div className="rounded-2xl border border-gray-100 bg-white/60 backdrop-blur-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h3 className="text-sm font-bold text-gray-800 flex items-center gap-2">🕐 Son Şikayetler</h3>
          <button onClick={() => setActiveTab('REPORTS')} className="text-xs font-semibold text-orange-500 hover:text-orange-600 transition">Tümünü Gör →</button>
        </div>
        {reports.slice(0, 3).map((r) => (
          <div key={r.id} className="px-6 py-3 border-b border-gray-50 last:border-0 flex items-center justify-between gap-4 hover:bg-orange-50/30 transition">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-gray-800 truncate">{r.post?.title || 'Silinmiş İlan'}</p>
              <p className="text-xs text-gray-400">{r.reportedBy?.fullName} · {formatDate(r.createdAt)}</p>
            </div>
            <span className={`flex-shrink-0 px-2.5 py-1 rounded-lg text-[10px] font-bold ${r.status === 'OPEN' ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-500'}`}>{r.status}</span>
          </div>
        ))}
        {reports.length === 0 && <p className="px-6 py-8 text-center text-sm text-gray-400">Kayıtlı şikayet yok.</p>}
      </div>
    </div>
  );
}
