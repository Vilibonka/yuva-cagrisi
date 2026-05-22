'use client';

import React, { Suspense } from 'react';
import MessagesComponent from '@/components/chat/MessagesComponent';
import { Loader2 } from 'lucide-react';

export default function MessagesPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-6xl h-[calc(100vh-100px)] flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="w-8 h-8 text-orange-500 animate-spin" />
            <span className="text-gray-400 text-sm font-medium">Mesajlar yükleniyor...</span>
          </div>
        </div>
      }
    >
      <MessagesComponent />
    </Suspense>
  );
}
