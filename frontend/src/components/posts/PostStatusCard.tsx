'use client';

import React from 'react';
import { PawPrint, Eye } from 'lucide-react';
import { PetPost } from '@/services/petPostService';
import { statusLabel, speciesMap } from '@/constants/petMaps';

interface PostStatusCardProps {
  post: PetPost;
}

export default function PostStatusCard({ post }: PostStatusCardProps) {
  const species = post.pet?.species ?? 'OTHER';

  return (
    <div className="relative bg-gradient-to-br from-orange-500 via-orange-600 to-rose-600 rounded-[2.5rem] p-8 text-white shadow-xl shadow-orange-500/10 overflow-hidden group animate-slideUp">
      {/* Decorative watermark with hover dynamic scaling */}
      <PawPrint className="absolute -right-5 -bottom-5 w-36 h-36 text-white/10 -rotate-12 transition-transform duration-700 group-hover:scale-110 pointer-events-none" />

      <div className="relative z-10 space-y-4">
        <div>
          <div className="text-[10px] font-black uppercase tracking-[0.25em] text-white/70 mb-1.5">
            İlan Durumu
          </div>
          <div className="text-2.5xl sm:text-3.5xl font-black tracking-tight leading-none">
            {statusLabel[post.status] || post.status}
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5 items-center">
          <div className="flex items-center gap-2 bg-white/20 backdrop-blur-md rounded-2xl px-4 py-2 border border-white/10">
            <span className="relative flex h-2 w-2">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${post.status === 'ACTIVE' ? 'bg-emerald-400' : 'bg-white'}`}></span>
              <span className={`relative inline-flex rounded-full h-2 w-2 ${post.status === 'ACTIVE' ? 'bg-emerald-300' : 'bg-white'}`}></span>
            </span>
            <span className="text-xs font-black uppercase tracking-wider">
              {speciesMap[species] || 'Hayvan'}
            </span>
          </div>

          {post.viewCount !== undefined && (
            <div className="flex items-center gap-1.5 bg-black/20 backdrop-blur-sm rounded-2xl px-4 py-2 border border-white/5 text-xs font-black text-white/80">
              <Eye className="w-3.5 h-3.5" />
              <span>{post.viewCount} Görünüm</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
