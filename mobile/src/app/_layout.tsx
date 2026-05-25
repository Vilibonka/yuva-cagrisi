import { DefaultTheme, ThemeProvider } from '@react-navigation/native';
import * as NavigationBar from 'expo-navigation-bar';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { Platform } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ToastProvider, colors } from '@/components/Design';
import { AuthProvider } from '@/context/AuthContext';

export default function RootLayout() {
  React.useEffect(() => {
    if (Platform.OS !== 'android') return;

    void NavigationBar.setBackgroundColorAsync(colors.background);
    void NavigationBar.setButtonStyleAsync('dark');
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AuthProvider>
          <ToastProvider>
            <ThemeProvider value={DefaultTheme}>
              <StatusBar style="dark" />
              <Stack
                screenOptions={{
                  contentStyle: { backgroundColor: colors.background },
                  headerShadowVisible: false,
                  headerStyle: { backgroundColor: colors.background },
                  headerTintColor: colors.ink,
                  headerTitleStyle: { fontWeight: '900' },
                }}
              >
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                <Stack.Screen name="login" options={{ title: 'Giriş' }} />
                <Stack.Screen name="register" options={{ title: 'Kayıt Ol' }} />
                <Stack.Screen name="forgot-password" options={{ title: 'Şifremi Unuttum' }} />
                <Stack.Screen name="reset-password" options={{ title: 'Şifre Sıfırla' }} />
                <Stack.Screen name="requests" options={{ title: 'Başvurularım' }} />
                <Stack.Screen name="my-listings" options={{ title: 'İlanlarım' }} />
                <Stack.Screen name="profile-settings" options={{ title: 'Profil Ayarları' }} />
                <Stack.Screen name="profile-privacy" options={{ title: 'Gizlilik ve Güvenlik' }} />
                <Stack.Screen name="profile-reports" options={{ title: 'Şikayetlerim' }} />
                <Stack.Screen name="profile-accounts" options={{ title: 'Oturum ve Hesap Yönetimi' }} />
                <Stack.Screen name="notifications" options={{ title: 'Bildirimler' }} />
                <Stack.Screen name="listings/edit/[id]" options={{ title: 'İlanı Düzenle' }} />
                <Stack.Screen name="post/[id]" options={{ title: 'İlan Detayı' }} />
                <Stack.Screen name="messages/[id]" options={{ title: 'Sohbet' }} />
              </Stack>
            </ThemeProvider>
          </ToastProvider>
        </AuthProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
