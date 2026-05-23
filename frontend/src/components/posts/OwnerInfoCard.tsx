'use client';

import React from 'react';
import { MessageSquare, Heart, Loader2, User } from 'lucide-react';
import { PetPost } from '@/services/petPostService';
import { buildMediaUrl } from '@/api';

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
    <div className="glass-card rounded-[2.5rem] p-8 border border-white/60 shadow-xl shadow-orange-500/5 animate-slideUp" style={{ animationDelay: '0.2s' }}>
      <div className="flex items-center gap-4.5 mb-6">
        {/* Multi-stop Premium Gradient Avatar Ring */}
        <div className="relative p-[3px] rounded-[1.5rem] bg-gradient-to-tr from-orange-400 via-pink-500 to-rose-500 shadow-md shadow-pink-500/10">
          <div className="h-14 w-14 rounded-2xl bg-white flex items-center justify-center overflow-hidden text-xl font-black text-gray-800 shadow-inner">
            {post.owner?.profileImageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={buildMediaUrl(post.owner.profileImageUrl) || undefined}
                alt={post.owner.fullName}
                className="h-full w-full object-cover transition-all duration-500 hover:scale-105"
              />
            ) : (
              <span className="bg-gradient-to-tr from-orange-500 to-rose-600 bg-clip-text text-transparent">
                {post.owner?.fullName?.charAt(0) || <User className="w-5 h-5" />}
              </span>
            )}
          </div>
        </div>
        <div>
          <div className="text-[10px] font-black text-gray-400/90 uppercase tracking-widest leading-none mb-1.5">İlan Sahibi</div>
          <div className="text-lg font-black text-gray-800 tracking-tight leading-tight">{post.owner?.fullName || 'Bilinmiyor'}</div>
        </div>
      </div>

      {!isOwner ? (
        <div className="space-y-3">
          <button
            disabled={loadingChat}
            onClick={startChat}
            className="w-full flex items-center justify-center gap-3 bg-slate-900 text-white py-4 rounded-2xl font-black tracking-tight transition-all duration-300 hover:bg-slate-950 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-950/20 active:scale-98 disabled:opacity-75 disabled:cursor-not-allowed disabled:transform-none outline-none"
          >
            {loadingChat ? <Loader2 className="w-5 h-5 animate-spin" /> : <MessageSquare className="w-5 h-5 text-orange-400" />}
            {loadingChat ? 'Bağlanıyor...' : 'İletişime Geç'}
          </button>

          <button
            onClick={() => {
              const el = document.getElementById('application-section');
              el?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-orange-50 to-orange-100/30 hover:from-orange-100 hover:to-orange-200/50 text-orange-600 border border-orange-200/40 hover:border-orange-300 py-3.5 rounded-2xl font-black transition-all duration-300 hover:-translate-y-0.5 active:scale-98 shadow-sm outline-none"
          >
            <Heart className="w-4.5 h-4.5 fill-current text-orange-500" /> Sahiplenme Başvurusu Yap
          </button>
        </div>
      ) : (
        <div className="text-center p-4 bg-gradient-to-r from-orange-50/50 to-orange-100/20 rounded-2xl border border-orange-100/30">
          <p className="text-xs font-black text-orange-700/60 tracking-wider">Bu sizin ilanınızdır.</p>
        </div>
      )}
    </div>
  );
}
