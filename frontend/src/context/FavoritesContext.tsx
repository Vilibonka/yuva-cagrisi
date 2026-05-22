'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { userService } from '@/services/userService';

interface FavoritesContextType {
  favorites: string[];
  isLoading: boolean;
  isFavorited: (postId: string) => boolean;
  toggleFavorite: (postId: string) => Promise<boolean>;
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  const [favorites, setFavorites] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchFavorites = useCallback(async () => {
    if (!isAuthenticated) {
      setFavorites([]);
      return;
    }

    setIsLoading(true);
    try {
      const data = await userService.getSavedPosts();
      setFavorites(data.map((fav) => fav.postId));
    } catch (err) {
      console.error('FavoritesContext: Failed to fetch saved posts', err);
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchFavorites();
  }, [fetchFavorites]);

  const isFavorited = useCallback(
    (postId: string) => {
      return favorites.includes(postId);
    },
    [favorites]
  );

  const toggleFavorite = useCallback(
    async (postId: string): Promise<boolean> => {
      if (!isAuthenticated) {
        throw new Error('User must be authenticated to toggle favorites');
      }

      try {
        const { saved } = await userService.toggleSavePost(postId);
        setFavorites((prev) =>
          saved ? [...prev, postId] : prev.filter((id) => id !== postId)
        );
        return saved;
      } catch (err) {
        console.error('FavoritesContext: Failed to toggle favorite status', err);
        throw err;
      }
    },
    [isAuthenticated]
  );

  return (
    <FavoritesContext.Provider value={{ favorites, isLoading, isFavorited, toggleFavorite }}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (context === undefined) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return context;
}
