'use client';

import React from 'react';
import { ChevronLeft, AlertTriangle, MapPin } from 'lucide-react';
import { useRouter } from 'next/navigation';
import PostImageGallery from './PostImageGallery';
import FavoriteButton from '../FavoriteButton';
import { PetPost } from '@/services/petPostService';
import { statusLabel, speciesMap, postTypeLabels } from '@/constants/petMaps';

interface PostDetailHeroProps {
  post: PetPost;
  isOwner: boolean;
  currentUser: { id: string } | null;
  onReport: () => void;
}

export default function PostDetailHero({
  post,
  isOwner,
  currentUser,
  onReport,
}: PostDetailHeroProps) {
  const router = useRouter();
  const typeInfo = postTypeLabels[post.postType] ?? postTypeLabels.FOUND_STRAY;

  return (
    <div className="glass-card rounded-[2.5rem] overflow-hidden border border-white/60 shadow-xl shadow-orange-500/5 animate-fadeInScale">
      {/* Top bar — breadcrumb, badges, actions */}
      <div className="flex items-center justify-between gap-4 px-6 sm:px-8 pt-6 sm:pt-8 pb-4">
        {/* Left: Back + badges */}
        <div className="flex items-center gap-3 min-w-0 flex-wrap">
          <button
            onClick={() => router.back()}
            className="group flex items-center gap-2 text-sm font-black text-gray-500 transition-all hover:text-orange-600 shrink-0"
          >
            <div className="p-2.5 rounded-2xl bg-white/80 shadow-md shadow-orange-500/5 ring-1 ring-gray-100 group-hover:bg-orange-50 group-hover:ring-orange-200 group-hover:-translate-x-0.5 active:scale-95 transition-all duration-300">
              <ChevronLeft className="h-4 w-4" />
            </div>
            <span className="hidden sm:inline-block tracking-tight text-gray-400 group-hover:text-orange-600 transition-colors">Geri Dön</span>
          </button>

          {/* Post type badge */}
          <span className={`inline-flex items-center rounded-2xl px-3.5 py-2 text-xs font-black text-white shadow-md shadow-black/5 hover:scale-[1.03] transition-transform duration-300 select-none ${typeInfo.color}`}>
            {typeInfo.label}
          </span>

          {/* Urgent badge */}
          {post.isUrgent && (
            <span className="inline-flex items-center gap-1.5 rounded-2xl bg-gradient-to-r from-red-500 to-rose-600 px-3.5 py-2 text-xs font-black text-white shadow-lg shadow-red-500/20 animate-pulse hover:scale-[1.03] transition-transform duration-300 select-none">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
              </span>
              Acil
            </span>
          )}

          {/* Status pill */}
          <span className={`hidden sm:inline-flex items-center gap-2 rounded-2xl px-3.5 py-2 text-xs font-black shadow-md select-none transition-all duration-300 hover:scale-[1.03] ${
            post.status === 'ACTIVE'
              ? 'bg-emerald-50/80 text-emerald-700 ring-1 ring-emerald-200/50 shadow-emerald-500/5'
              : post.status === 'ADOPTED'
                ? 'bg-violet-50/80 text-violet-700 ring-1 ring-violet-200/50 shadow-violet-500/5'
                : 'bg-gray-50/80 text-gray-600 ring-1 ring-gray-200/50'
          }`}>
            <span className="relative flex h-2 w-2">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${post.status === 'ACTIVE' ? 'bg-emerald-400' : 'bg-gray-400'}`}></span>
              <span className={`relative inline-flex rounded-full h-2 w-2 ${post.status === 'ACTIVE' ? 'bg-emerald-500' : 'bg-gray-500'}`}></span>
            </span>
            {statusLabel[post.status] || post.status}
          </span>
        </div>

        {/* Right: Favorite + Report */}
        <div className="flex items-center gap-2 shrink-0">
          <FavoriteButton postId={post.id} />
          {!isOwner && (
            <button
              onClick={() => {
                if (!currentUser) {
                  router.push('/login');
                  return;
                }
                onReport();
              }}
              className="flex items-center gap-1.5 p-2.5 rounded-2xl text-gray-400 bg-white/80 shadow-md shadow-orange-500/5 ring-1 ring-gray-100/50 hover:bg-red-50/50 hover:text-red-500 hover:ring-red-100 transition-all duration-300"
              title="İlanı Bildir"
            >
              <AlertTriangle className="h-4.5 w-4.5" />
            </button>
          )}
        </div>
      </div>

      {/* Title */}
      <div className="px-6 sm:px-8 pb-5">
        <h1 className="text-2xl sm:text-3.5xl font-black text-gray-900 tracking-tight leading-tight">
          {post.title}
        </h1>
        {post.city && (
          <div className="mt-2.5 flex items-center flex-wrap gap-2 text-sm font-black text-gray-400/80">
            <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-orange-50/50 text-orange-600 text-xs font-bold border border-orange-100/30">
              <MapPin className="w-3.5 h-3.5" /> {post.city}
            </span>
            {post.pet?.species && (
              <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gray-50 text-gray-600 text-xs font-bold border border-gray-100">
                {speciesMap[post.pet.species] || post.pet.species}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Image Gallery */}
      <div className="px-4 sm:px-6 pb-6">
        <PostImageGallery images={post.images} title={post.title} />
      </div>
    </div>
  );
}
