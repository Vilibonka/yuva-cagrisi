'use client';

import React from 'react';
import Link from 'next/link';
import { AdminReport } from '@/services/adminService';

interface AdminReportsTabProps {
  reports: AdminReport[];
  actionLoading: string | null;
  dismissReport: (reportId: string) => void;
  removePost: (reportId: string) => void;
  formatDate: (d: string) => string;
}

export default function AdminReportsTab({
  reports,
  actionLoading,
  dismissReport,
  removePost,
  formatDate,
}: AdminReportsTabProps) {
  return (
    <div className="animate-fadeIn space-y-5">
      <div>
        <h2 className="text-xl font-black text-gray-900 tracking-tight">Şikayet Yönetimi</h2>
        <p className="text-sm text-gray-500 mt-0.5">Kullanıcılar tarafından şikayet edilen içerikleri inceleyin.</p>
      </div>

      <div className="rounded-2xl border border-gray-100 bg-white/60 backdrop-blur-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50/80 text-gray-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4 font-semibold">İlan</th>
                <th className="px-6 py-4 font-semibold">Şikayet Eden</th>
                <th className="px-6 py-4 font-semibold">Sebep</th>
                <th className="px-6 py-4 font-semibold">Durum</th>
                <th className="px-6 py-4 font-semibold">Tarih</th>
                <th className="px-6 py-4 font-semibold">İşlemler</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {reports.map((r) => (
                <tr key={r.id} className="hover:bg-orange-50/30 transition-colors">
                  <td className="px-6 py-4">
                    <Link
                      href={`/posts/${r.post?.id}`}
                      target="_blank"
                      className="font-semibold text-orange-600 hover:underline text-sm"
                    >
                      {r.post?.title || 'Silinmiş İlan'}
                    </Link>
                    {r.post?.status && <p className="text-[10px] text-gray-400 mt-0.5">Durum: {r.post.status}</p>}
                  </td>
                  <td className="px-6 py-4 text-gray-600 text-sm">{r.reportedBy?.fullName}</td>
                  <td className="px-6 py-4">
                    <span className="font-semibold text-gray-700 text-sm">{r.reason}</span>
                    {r.description && <p className="text-xs text-gray-400 mt-1 max-w-[200px] line-clamp-2">{r.description}</p>}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold ${
                        r.status === 'OPEN'
                          ? 'bg-orange-100 text-orange-700'
                          : r.status === 'REVIEWED'
                            ? 'bg-green-100 text-green-700'
                            : r.status === 'DISMISSED'
                              ? 'bg-gray-100 text-gray-500'
                              : 'bg-red-100 text-red-600'
                      }`}
                    >
                      {r.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-400 text-xs">{formatDate(r.createdAt)}</td>
                  <td className="px-6 py-4">
                    {r.status === 'OPEN' && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => dismissReport(r.id)}
                          disabled={actionLoading === r.id}
                          className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-lg text-xs transition disabled:opacity-50"
                        >
                          Yoksay
                        </button>
                        <button
                          onClick={() => removePost(r.id)}
                          disabled={actionLoading === r.id}
                          className="px-3 py-1.5 bg-red-100 hover:bg-red-200 text-red-700 font-semibold rounded-lg text-xs transition flex items-center gap-1 disabled:opacity-50"
                        >
                          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                            />
                          </svg>
                          Sil
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              {reports.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-400 text-sm">
                    Kayıtlı şikayet yok.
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
