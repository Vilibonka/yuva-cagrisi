'use client';

import React, { Suspense } from 'react';
import ProfileReports from '@/components/profile/ProfileReports';
import { Loader2 } from 'lucide-react';

export default function ProfileReportsPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-orange-500" />
      </div>
    }>
      <ProfileReports />
    </Suspense>
  );
}
