'use client';

import React from 'react';

export default function PostDetailSkeleton() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 animate-fadeIn">
      <div className="grid gap-7 lg:grid-cols-[1fr_380px]">
        {/* Left column skeleton */}
        <div className="space-y-7">
          {/* Hero card */}
          <div className="glass-card rounded-[2rem] p-6 space-y-5">
            {/* Top bar */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl animate-shimmer" />
                <div className="w-24 h-7 rounded-xl animate-shimmer" />
              </div>
              <div className="w-10 h-10 rounded-full animate-shimmer" />
            </div>

            {/* Title */}
            <div className="space-y-2.5 px-1">
              <div className="w-3/4 h-8 rounded-xl animate-shimmer" />
              <div className="w-1/3 h-4 rounded-lg animate-shimmer" />
            </div>

            {/* Image */}
            <div className="aspect-[4/3] rounded-[1.5rem] animate-shimmer" />

            {/* Thumbnails */}
            <div className="flex gap-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="w-20 aspect-[4/3] rounded-xl animate-shimmer" />
              ))}
            </div>
          </div>

          {/* Facts grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-16 rounded-2xl animate-shimmer" />
            ))}
          </div>

          {/* Description card */}
          <div className="glass-card rounded-[2rem] p-8 space-y-4">
            <div className="w-40 h-6 rounded-lg animate-shimmer" />
            <div className="space-y-2.5">
              <div className="w-full h-4 rounded-lg animate-shimmer" />
              <div className="w-full h-4 rounded-lg animate-shimmer" />
              <div className="w-5/6 h-4 rounded-lg animate-shimmer" />
              <div className="w-2/3 h-4 rounded-lg animate-shimmer" />
            </div>
          </div>
        </div>

        {/* Right column skeleton */}
        <div className="space-y-7">
          {/* Status card */}
          <div className="h-40 rounded-[2rem] bg-gradient-to-br from-orange-200/60 to-rose-200/40 animate-pulse" />

          {/* Specs card */}
          <div className="glass-card rounded-[2rem] p-7 space-y-5">
            <div className="w-28 h-4 rounded-lg animate-shimmer" />
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="flex items-center justify-between py-2">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl animate-shimmer" />
                  <div className="w-16 h-4 rounded-lg animate-shimmer" />
                </div>
                <div className="w-20 h-4 rounded-lg animate-shimmer" />
              </div>
            ))}
          </div>

          {/* Owner card */}
          <div className="glass-card rounded-[2rem] p-7 space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl animate-shimmer" />
              <div className="space-y-2">
                <div className="w-20 h-3 rounded-lg animate-shimmer" />
                <div className="w-32 h-5 rounded-lg animate-shimmer" />
              </div>
            </div>
            <div className="w-full h-12 rounded-xl animate-shimmer" />
            <div className="w-full h-12 rounded-xl animate-shimmer" />
          </div>
        </div>
      </div>
    </div>
  );
}
