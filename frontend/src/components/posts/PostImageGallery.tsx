'use client';

import React, { useState } from 'react';
import { ChevronLeft, PawPrint } from 'lucide-react';
import { buildMediaUrl } from '@/api';

interface PostImageGalleryProps {
  images?: Array<{ id?: string; imageUrl: string; isPrimary: boolean }>;
  title: string;
}

export default function PostImageGallery({ images, title }: PostImageGalleryProps) {
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  if (!images || images.length === 0) {
    return (
      <div className="relative aspect-[4/3] rounded-[2rem] bg-[#f8fafc] ring-1 ring-gray-100 overflow-hidden flex items-center justify-center">
        <PawPrint className="w-20 h-20 text-gray-200" />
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
    <div className="space-y-4">
      {/* Active Viewer */}
      <div className="relative aspect-[4/3] rounded-[2rem] bg-[#f8fafc] ring-1 ring-gray-100 overflow-hidden group">
        <img
          src={buildMediaUrl(images[activeImageIndex].imageUrl) || undefined}
          alt={title}
          className="h-full w-full object-contain"
        />
        {images.length > 1 && (
          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex justify-between px-6 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={handlePrev}
              className="p-3 rounded-2xl bg-white/80 backdrop-blur-md shadow-xl hover:bg-white transition-all outline-none"
              aria-label="Önceki Görsel"
            >
              <ChevronLeft className="w-6 h-6 text-gray-900" />
            </button>
            <button
              onClick={handleNext}
              className="p-3 rounded-2xl bg-white/80 backdrop-blur-md shadow-xl hover:bg-white transition-all outline-none"
              aria-label="Sonraki Görsel"
            >
              <ChevronLeft className="w-6 h-6 text-gray-900 rotate-180" />
            </button>
          </div>
        )}
      </div>

      {/* Thumbnails Row */}
      {images.length > 1 && (
        <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
          {images.map((img, idx) => (
            <button
              key={img.id || idx}
              onClick={() => setActiveImageIndex(idx)}
              className={`relative flex-shrink-0 w-24 aspect-[4/3] rounded-2xl overflow-hidden ring-2 transition-all outline-none ${
                activeImageIndex === idx
                  ? 'ring-orange-500 scale-105 shadow-lg'
                  : 'ring-transparent opacity-60 hover:opacity-100'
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
