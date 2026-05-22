'use client';

import React from 'react';
import Link from 'next/link';
import { Clock, Image as ImageIcon, MapPin } from 'lucide-react';
import FavoriteButton from '../FavoriteButton';
import { PetPost } from '@/services/petPostService';
import { buildMediaUrl } from '@/api';

interface PostCardProps {
  post: PetPost;
  timeAgo: (dateStr: string) => string;
  speciesEmojis: Record<string, string>;
  speciesLabels: Record<string, string>;
  postTypeLabels: Record<string, { label: string; color: string }>;
}

export default function PostCard({
  post,
  timeAgo,
  speciesEmojis,
  speciesLabels,
  postTypeLabels,
}: PostCardProps) {
  const primaryImage = post.images?.find((img) => img.isPrimary) ?? post.images?.[0];
  const imageUrl = buildMediaUrl(primaryImage?.imageUrl);
  const species = post.pet?.species ?? 'OTHER';
  const typeInfo = postTypeLabels[post.postType] ?? postTypeLabels.FOUND_STRAY;

  return (
    <div className="group relative overflow-hidden rounded-3xl border border-white/60 bg-white/80 backdrop-blur-sm shadow-lg shadow-orange-100/20 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-orange-200/30 hover:border-orange-200/40">
      <Link href={`/posts/${post.id}`} className="flex flex-col">
        {/* Image */}
        <div className="relative h-60 overflow-hidden bg-gradient-to-br from-orange-50 to-gray-100">
          {imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={imageUrl}
              alt={post.title}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center text-gray-300">
              <ImageIcon className="mb-2 h-12 w-12 opacity-40" />
              <span className="text-xs font-medium">Görsel Yok</span>
            </div>
          )}

          {/* Dark gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/5 to-transparent" />

          {/* Type + Urgent badges */}
          <div className="absolute left-3 top-3 flex flex-col gap-1.5">
            <span className={`inline-flex items-center rounded-xl px-2.5 py-1 text-xs font-bold text-white shadow-md backdrop-blur-sm ${typeInfo.color}`}>
              {typeInfo.label}
            </span>
            {post.isUrgent && (
              <span className="inline-flex items-center gap-1 rounded-xl bg-red-500 px-2.5 py-1 text-xs font-bold text-white shadow-md animate-pulse">
                🚨 Acil
              </span>
            )}
          </div>

          {/* Species & Age badges */}
          <div className="absolute bottom-3 left-3 flex gap-1.5">
            <span className="rounded-xl bg-white/90 px-2.5 py-1 text-xs font-bold text-gray-800 shadow-sm backdrop-blur-sm">
              {speciesEmojis[species]} {speciesLabels[species] ?? species}
            </span>
            {post.pet?.estimatedAgeMonths !== undefined && (
              <span className="rounded-xl bg-white/90 px-2.5 py-1 text-xs font-bold text-teal-700 shadow-sm backdrop-blur-sm">
                {post.pet.estimatedAgeMonths <= 3
                  ? 'Bebek'
                  : post.pet.estimatedAgeMonths <= 12
                    ? 'Genç'
                    : post.pet.estimatedAgeMonths <= 48
                      ? 'Yetişkin'
                      : 'Yaşlı'}
              </span>
            )}
          </div>

          {/* Time badge */}
          <div className="absolute bottom-3 right-3">
            <span className="inline-flex items-center gap-1 rounded-xl bg-black/50 px-2.5 py-1 text-[11px] font-medium text-white/90 backdrop-blur-sm">
              <Clock className="h-3 w-3" /> {timeAgo(post.createdAt)}
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="flex flex-1 flex-col p-5">
          <h3 className="line-clamp-2 text-base font-black text-gray-800 tracking-tight transition-colors group-hover:text-orange-600">
            {post.title}
          </h3>
          {post.description && (
            <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-gray-400">{post.description}</p>
          )}

          <div className="mt-auto pt-4">
            <div className="flex items-center justify-between border-t border-gray-100/80 pt-3">
              <div className="flex items-center gap-1.5 text-sm text-gray-500">
                <MapPin className="h-3.5 w-3.5 text-orange-400" />
                <span className="font-semibold">{post.city}</span>
              </div>
              {post.owner && (
                <div className="flex items-center gap-1.5 text-xs text-gray-400">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-orange-400 to-orange-600 text-[10px] font-black text-white shadow-sm">
                    {post.owner.fullName?.charAt(0) ?? '?'}
                  </div>
                  <span className="max-w-[100px] truncate font-medium">{post.owner.fullName}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </Link>

      {/* Favorite button */}
      <div className="absolute right-3 top-3 z-10">
        <FavoriteButton postId={post.id} />
      </div>
    </div>
  );
}
