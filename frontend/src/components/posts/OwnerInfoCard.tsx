'use client';

import React from 'react';
import { MessageSquare, Heart, Loader2 } from 'lucide-react';
import { PetPost } from '@/services/petPostService';

interface OwnerInfoCardProps {
  post: PetPost;
  currentUser: { id: string } | null;
  loadingChat: boolean;
  startChat: () => void;
}

export default function OwnerInfoCard({
  post,
  currentUser,
  loadingChat,
  startChat,
}: OwnerInfoCardProps) {
  const isOwner = Boolean(currentUser && currentUser.id === post.owner?.id);

  return (
    <div className="bg-gray-50 rounded-[2.5rem] p-8 ring-1 ring-gray-100">
      <div className="flex items-center gap-4 mb-6">
        <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-orange-400 to-rose-500 text-white flex items-center justify-center text-xl font-black shadow-lg">
          {post.owner?.fullName?.charAt(0) || '?'}
        </div>
        <div>
          <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest">İlan Sahibi</div>
          <div className="text-lg font-black text-gray-800">{post.owner?.fullName || 'Bilinmiyor'}</div>
        </div>
      </div>

      {!isOwner ? (
        <div className="space-y-3">
          <button
            disabled={loadingChat}
            onClick={startChat}
            className="w-full flex items-center justify-center gap-3 bg-gray-900 text-white py-4 rounded-[1.25rem] font-black transition-all hover:bg-black hover:-translate-y-1 active:scale-95 shadow-xl shadow-gray-200 disabled:opacity-70 disabled:cursor-not-allowed outline-none"
          >
            {loadingChat ? <Loader2 className="w-5 h-5 animate-spin" /> : <MessageSquare className="w-5 h-5" />}
            {loadingChat ? 'Bağlanıyor...' : 'İletişime Geç'}
          </button>

          <button
            onClick={() => {
              const el = document.getElementById('application-section');
              el?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="w-full flex items-center justify-center gap-3 bg-white text-orange-600 border-2 border-orange-100 py-3.5 rounded-[1.25rem] font-black transition-all hover:bg-orange-50 active:scale-95 outline-none"
          >
            <Heart className="w-4 h-4" /> Sahiplenme Başvurusu Yap
          </button>
        </div>
      ) : (
        <div className="text-center p-4 bg-white rounded-2xl border border-gray-100">
          <p className="text-xs font-bold text-gray-400">Bu sizin ilanınızdır.</p>
        </div>
      )}
    </div>
  );
}
