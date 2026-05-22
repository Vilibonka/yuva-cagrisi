'use client';

import React from 'react';

export default function SkeletonCard() {
  return (
    <div className="overflow-hidden rounded-3xl border border-white/60 bg-white/70 backdrop-blur-sm shadow-lg">
      <div className="h-60 animate-pulse bg-gradient-to-br from-orange-50 to-gray-100" />
      <div className="space-y-3 p-5">
        <div className="h-5 w-3/4 animate-pulse rounded-xl bg-gray-100" />
        <div className="h-4 w-1/2 animate-pulse rounded-xl bg-gray-100" />
        <div className="flex gap-2 pt-1">
          <div className="h-6 w-16 animate-pulse rounded-full bg-orange-50" />
          <div className="h-6 w-20 animate-pulse rounded-full bg-gray-100" />
        </div>
      </div>
    </div>
  );
}
