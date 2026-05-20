import React, { useEffect } from 'react';
import { router } from 'expo-router';

import { appendListingFormData, ListingForm, ListingFormValues } from '@/components/ListingForm';
import { LoadingState, useToast } from '@/components/Design';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import { getApiErrorMessage } from '@/lib/errors';

export default function CreatePostScreen() {
  const { isAuthenticated, isLoading, user } = useAuth();
  const { showToast } = useToast();

  useEffect(() => {
    if (!isLoading && user?.role === 'ADMIN') {
      router.replace('/admin' as never);
      return;
    }
    if (!isLoading && !isAuthenticated) {
      router.replace({ pathname: '/login', params: { redirectTo: '/create' } });
    }
  }, [isAuthenticated, isLoading, user?.role]);

  const submit = async (values: ListingFormValues) => {
    const payload = new FormData();
    appendListingFormData(payload, values);

    try {
      await api.post('/pet-posts', payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      showToast({ title: 'İlan yayınlandı', description: 'Dostumuz artık listede görünüyor.', tone: 'success' });
      router.replace('/');
    } catch (error) {
      showToast({
        title: 'İlan oluşturulamadı',
        description: getApiErrorMessage(error, 'Lütfen tekrar dene.'),
        tone: 'error',
      });
    }
  };

  if (isLoading || !isAuthenticated || user?.role === 'ADMIN') {
    return <LoadingState label="Hesap kontrol ediliyor..." />;
  }

  return (
    <ListingForm
      title="Yeni ilan oluştur"
      subtitle="Net fotoğraf ve iyi açıklama, doğru yuvaya ulaşma şansını artırır."
      submitLabel="İlanı Yayınla"
      onSubmit={submit}
    />
  );
}
