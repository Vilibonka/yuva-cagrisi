import { zodResolver } from '@hookform/resolvers/zod';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, type Href, useLocalSearchParams } from 'expo-router';
import { Eye, EyeOff, Lock, Mail, PawPrint } from 'lucide-react-native';
import { z } from 'zod';

import { Button, Field, colors, useSafeBottomPadding } from '@/components/Design';
import { useAuth } from '@/context/AuthContext';
import { getApiErrorMessage } from '@/lib/errors';
import { getPostAuthRedirectTarget, getRedirectTarget } from '@/lib/navigation';
import { emailField } from '@/lib/validation';

const loginSchema = z.object({
  email: emailField(),
  password: z.string().min(1, 'Şifre gerekli.').max(100, 'Şifre en fazla 100 karakter olabilir.'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginScreen() {
  const { signIn } = useAuth();
  const { redirectTo } = useLocalSearchParams<{ redirectTo?: string }>();
  const bottomPadding = useSafeBottomPadding(28);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    defaultValues: {
      email: '',
      password: '',
    },
    mode: 'onTouched',
    resolver: zodResolver(loginSchema),
  });

  const submit = handleSubmit(async (values) => {
    setError(null);
    try {
      const session = await signIn(values.email.trim(), values.password);
      router.replace(getPostAuthRedirectTarget(session.user.role, redirectTo) as Href);
    } catch (submitError) {
      setError(getApiErrorMessage(submitError, 'Bilgilerini kontrol edip tekrar dene.'));
    }
  });

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
      <ScrollView contentContainerStyle={[styles.container, { paddingBottom: bottomPadding }]} keyboardShouldPersistTaps="handled">
        <LinearGradient colors={['#f97316', '#fb923c', '#f59e0b']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
          <View style={styles.heroPatternOne} />
          <View style={styles.heroPatternTwo} />
          <View style={styles.logoWrap}>
            <Image source={require('../../assets/images/icon.png')} style={styles.logo} />
          </View>
          <Text style={styles.brand}>BİR YUVA BİR DOST</Text>
          <Text style={styles.heroTitle}>Tekrar hoş geldin</Text>
          <Text style={styles.heroText}>Favorilerini, mesajlarını ve başvurularını kaldığın yerden takip et.</Text>
        </LinearGradient>

        <View style={styles.card}>
          <View style={styles.heading}>
            <View style={styles.pill}>
              <PawPrint color={colors.primaryDark} size={15} />
              <Text style={styles.pillText}>Güvenli giriş</Text>
            </View>
            <Text style={styles.title}>Hesabına giriş yap</Text>
          </View>

          {error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorTitle}>Giriş başarısız</Text>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <Controller
            control={control}
            name="email"
            render={({ field: { onBlur, onChange, value } }) => (
              <Field
                label="E-posta"
                value={value}
                onBlur={onBlur}
                onChangeText={onChange}
                autoCapitalize="none"
                keyboardType="email-address"
                leftIcon={<Mail color={colors.subtle} size={19} />}
                placeholder="ornek@email.com"
                error={errors.email?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="password"
            render={({ field: { onBlur, onChange, value } }) => (
              <Field
                label="Şifre"
                value={value}
                onBlur={onBlur}
                onChangeText={onChange}
                secureTextEntry={!showPassword}
                leftIcon={<Lock color={colors.subtle} size={19} />}
                placeholder="Şifren"
                rightAccessory={
                  <Pressable onPress={() => setShowPassword((current) => !current)} hitSlop={10}>
                    {showPassword ? <EyeOff color={colors.muted} size={20} /> : <Eye color={colors.muted} size={20} />}
                  </Pressable>
                }
                error={errors.password?.message}
              />
            )}
          />

          <View style={styles.linkRow}>
            <Pressable onPress={() => router.push('/forgot-password' as Href)}>
              <Text style={styles.link}>Şifremi unuttum</Text>
            </Pressable>
          </View>

          <Button title="Giriş Yap" loading={isSubmitting} onPress={submit} />

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>veya</Text>
            <View style={styles.dividerLine} />
          </View>

          <Button
            title="Hesabım yok, kayıt olayım"
            variant="secondary"
            onPress={() => router.push({ pathname: '/register', params: { redirectTo: getRedirectTarget(redirectTo) } })}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { gap: 18, padding: 16 },
  hero: {
    borderRadius: 28,
    minHeight: 260,
    overflow: 'hidden',
    padding: 22,
  },
  heroPatternOne: {
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderRadius: 90,
    height: 180,
    position: 'absolute',
    right: -54,
    top: -64,
    width: 180,
  },
  heroPatternTwo: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 70,
    bottom: -42,
    height: 140,
    left: -44,
    position: 'absolute',
    width: 140,
  },
  logoWrap: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderRadius: 24,
    height: 74,
    justifyContent: 'center',
    width: 74,
  },
  logo: { height: 54, width: 54 },
  brand: { color: 'rgba(255,255,255,0.82)', fontSize: 12, fontWeight: '900', letterSpacing: 0, marginTop: 18 },
  heroTitle: { color: '#fff', fontSize: 32, fontWeight: '900', lineHeight: 38, marginTop: 8 },
  heroText: { color: 'rgba(255,255,255,0.86)', fontSize: 15, lineHeight: 22, marginTop: 8, maxWidth: 280 },
  card: {
    backgroundColor: 'rgba(255,255,255,0.96)',
    borderColor: 'rgba(255,210,184,0.75)',
    borderRadius: 24,
    borderWidth: 1,
    gap: 8,
    padding: 18,
    shadowColor: '#f97316',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.1,
    shadowRadius: 22,
    elevation: 4,
  },
  heading: { gap: 10, marginBottom: 6 },
  pill: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: colors.primarySoft,
    borderColor: colors.lineStrong,
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 7,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  pillText: { color: colors.primaryDark, fontSize: 12, fontWeight: '900' },
  title: { color: colors.ink, fontSize: 25, fontWeight: '900' },
  errorBox: {
    backgroundColor: '#fee2e2',
    borderColor: '#fecaca',
    borderRadius: 16,
    borderWidth: 1,
    gap: 4,
    marginBottom: 8,
    padding: 13,
  },
  errorTitle: { color: colors.danger, fontSize: 13, fontWeight: '900' },
  errorText: { color: '#991b1b', fontSize: 13, lineHeight: 19 },
  linkRow: { alignItems: 'flex-end', marginBottom: 8, marginTop: -6 },
  link: { color: colors.primaryDark, fontSize: 13, fontWeight: '900' },
  divider: { alignItems: 'center', flexDirection: 'row', gap: 10, marginVertical: 8 },
  dividerLine: { backgroundColor: colors.line, flex: 1, height: 1 },
  dividerText: { color: colors.subtle, fontSize: 12, fontWeight: '800' },
});
