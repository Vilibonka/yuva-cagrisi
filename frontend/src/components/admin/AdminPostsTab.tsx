'use client';

import React from 'react';
import Link from 'next/link';
import { AdminPost } from '@/services/adminService';

interface AdminPostsTabProps {
  posts: AdminPost[];
  actionLoading: string | null;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  deletePostDirectly: (postId: string) => void;
  formatDate: (d: string) => string;
}

export default function AdminPostsTab({
  posts,
  actionLoading,
  searchQuery,
  setSearchQuery,
  deletePostDirectly,
  formatDate,
}: AdminPostsTabProps) {
  return (
    <div className="animate-fadeIn space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-black text-gray-900 tracking-tight">İlan Yönetimi</h2>
          <p className="text-sm text-gray-500 mt-0.5">Sistemdeki tüm ilanları görüntüleyin ve denetleyin.</p>
        </div>
        {/* Search */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
            <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input
            type="text"
            placeholder="İlan ara..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="block w-64 rounded-xl border border-gray-200 bg-gray-50/50 pl-10 pr-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 transition-all focus:border-orange-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-orange-100"
          />
        </div>
      </div>

      <div className="rounded-2xl border border-gray-100 bg-white/60 backdrop-blur-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50/80 text-gray-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4 font-semibold">İlan / Hayvan</th>
                <th className="px-6 py-4 font-semibold">Sahibi</th>
                <th className="px-6 py-4 font-semibold">Konum</th>
                <th className="px-6 py-4 font-semibold">Durum</th>
                <th className="px-6 py-4 font-semibold">Tarih</th>
                <th className="px-6 py-4 font-semibold">İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {posts.map((p) => (
                <tr key={p.id} className="hover:bg-orange-50/30 transition-colors">
                  <td className="px-6 py-4">
                    <Link
                      href={`/posts/${p.id}`}
                      target="_blank"
                      className="font-bold text-gray-800 hover:text-orange-600 transition-colors"
                    >
                      {p.title}
                    </Link>
                    <p className="text-[10px] text-gray-400 mt-0.5">
                      {p.pet.species} · {p.pet.name || 'İsimsiz'}
                    </p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm font-medium text-gray-700">{p.owner.fullName}</p>
                    <p className="text-[10px] text-gray-400">{p.owner.email}</p>
                  </td>
                  <td className="px-6 py-4 text-gray-500 text-xs">{p.city.name}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        p.status === 'ACTIVE'
                          ? 'bg-emerald-100 text-emerald-700'
                          : p.status === 'PENDING'
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-gray-100 text-gray-500'
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-400 text-xs">{formatDate(p.createdAt)}</td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => deletePostDirectly(p.id)}
                      disabled={actionLoading === p.id}
                      className="p-2 text-gray-400 hover:text-red-500 transition-colors disabled:opacity-50"
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                    </button>
                  </td>
                </tr>
              ))}
              {posts.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-400 text-sm">
                    İlan bulunamadı.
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
