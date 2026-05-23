'use client';

import React, { Suspense } from 'react';
import ProfilePrivacy from '@/components/profile/ProfilePrivacy';
import { Loader2 } from 'lucide-react';

export default function ProfilePrivacyPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-orange-500" />
      </div>
    }>
      <ProfilePrivacy />
    </Suspense>
  );
}
