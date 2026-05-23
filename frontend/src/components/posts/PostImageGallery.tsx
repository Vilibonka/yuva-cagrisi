'use client';

import React, { useState } from 'react';
import { ChevronLeft, PawPrint, Eye } from 'lucide-react';
import { buildMediaUrl } from '@/api';

interface PostImageGalleryProps {
  images?: Array<{ id?: string; imageUrl: string; isPrimary: boolean }>;
  title: string;
}

export default function PostImageGallery({ images, title }: PostImageGalleryProps) {
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  if (!images || images.length === 0) {
    return (
      <div className="relative aspect-[4/3] rounded-[2.5rem] bg-slate-50/50 border border-dashed border-slate-200 ring-1 ring-gray-100/50 overflow-hidden flex items-center justify-center animate-fadeInScale">
        <div className="text-center space-y-3">
          <div className="h-16 w-16 bg-white rounded-2xl flex items-center justify-center mx-auto shadow-md">
            <PawPrint className="w-8 h-8 text-slate-300" />
          </div>
          <p className="text-sm font-bold text-slate-400">Görsel Bulunmuyor</p>
        </div>
      </div>
    );
  }

  const handlePrev = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setActiveImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNext = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setActiveImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="space-y-5">
      {/* Active Viewer */}
      <div className="relative aspect-[4/3] rounded-[2.5rem] bg-slate-950/5 border border-white/60 ring-1 ring-gray-200/30 overflow-hidden group shadow-lg shadow-orange-950/5">
        <img
          src={buildMediaUrl(images[activeImageIndex].imageUrl) || undefined}
          alt={title}
          className="h-full w-full object-cover transition-all duration-700 ease-out group-hover:scale-[1.025]"
        />

        {/* Count Badge Overlay */}
        <div className="absolute top-5 right-5 bg-slate-900/85 backdrop-blur-md text-white text-xs font-black px-4 py-2 rounded-2xl z-10 tracking-widest ring-1 ring-white/10 select-none shadow-lg animate-fadeInScale flex items-center gap-1.5">
          <Eye className="w-3.5 h-3.5 text-orange-400" />
          <span>{activeImageIndex + 1} / {images.length}</span>
        </div>

        {images.length > 1 && (
          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex justify-between px-5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
            <button
              onClick={handlePrev}
              className="p-3.5 rounded-2xl bg-white/90 backdrop-blur-md border border-white/40 shadow-xl hover:bg-white hover:-translate-x-0.5 active:scale-90 transition-all duration-300 pointer-events-auto outline-none flex items-center justify-center"
              aria-label="Önceki Görsel"
            >
              <ChevronLeft className="w-5 h-5 text-gray-900" />
            </button>
            <button
              onClick={handleNext}
              className="p-3.5 rounded-2xl bg-white/90 backdrop-blur-md border border-white/40 shadow-xl hover:bg-white hover:translate-x-0.5 active:scale-90 transition-all duration-300 pointer-events-auto outline-none flex items-center justify-center"
              aria-label="Sonraki Görsel"
            >
              <ChevronLeft className="w-5 h-5 text-gray-900 rotate-180" />
            </button>
          </div>
        )}
      </div>

      {/* Thumbnails Row */}
      {images.length > 1 && (
        <div className="flex gap-3 overflow-x-auto py-1 px-0.5 no-scrollbar">
          {images.map((img, idx) => (
            <button
              key={img.id || idx}
              onClick={() => setActiveImageIndex(idx)}
              className={`relative flex-shrink-0 w-24 aspect-[4/3] rounded-2xl overflow-hidden transition-all duration-300 outline-none ${
                activeImageIndex === idx
                  ? 'ring-4 ring-orange-500 ring-offset-2 scale-105 shadow-md shadow-orange-500/20'
                  : 'ring-1 ring-gray-200/50 opacity-60 hover:opacity-100 hover:scale-[1.02]'
              }`}
            >
              <img
                src={buildMediaUrl(img.imageUrl) || undefined}
                className="w-full h-full object-cover"
                alt={`${title} - Küçük Resim`}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
