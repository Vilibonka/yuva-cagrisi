'use client';

import React, { useState } from 'react';
import { Heart } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useFavorites } from '@/context/FavoritesContext';
import { useRouter } from 'next/navigation';

interface FavoriteButtonProps {
  postId: string;
}

export default function FavoriteButton({ postId }: FavoriteButtonProps) {
  const { isAuthenticated } = useAuth();
  const { isFavorited, toggleFavorite } = useFavorites();
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      router.push('/login');
      return;
    }

    setLoading(true);
    try {
      await toggleFavorite(postId);
    } catch (err) {
      console.error('Favori işlemi başarısız:', err);
    } finally {
      setLoading(false);
    }
  };

  const favorited = isFavorited(postId);

  return (
    <button
      onClick={handleToggle}
      disabled={loading}
      className={`rounded-full p-2 transition-all duration-300 ${
        favorited
          ? 'bg-red-500 text-white shadow-lg shadow-red-500/30 scale-110'
          : 'bg-white/80 text-gray-600 hover:text-red-500 hover:shadow-md'
      } backdrop-blur-sm outline-none`}
      aria-label={favorited ? 'Favorilerden kaldır' : 'Favorilere ekle'}
    >
      <Heart
        className={`h-5 w-5 transition-transform ${
          favorited ? 'fill-current' : ''
        } ${loading ? 'animate-pulse' : ''}`}
      />
    </button>
  );
}
