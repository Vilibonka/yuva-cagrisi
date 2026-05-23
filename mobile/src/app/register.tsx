import { zodResolver } from '@hookform/resolvers/zod';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, type Href, useLocalSearchParams } from 'expo-router';
import { Eye, EyeOff, Lock, Mail, MapPin, Phone, UserRound } from 'lucide-react-native';
import { z } from 'zod';

import { CitySelect } from '@/components/CitySelect';
import { Button, Field, colors, useSafeBottomPadding } from '@/components/Design';
import { useAuth } from '@/context/AuthContext';
import { getApiErrorMessage, getApiFieldError } from '@/lib/errors';
import { getPostAuthRedirectTarget, getRedirectTarget } from '@/lib/navigation';
import { emailField, emptyToUndefined, fullNamePattern, optionalPhoneField, optionalTrimmedText } from '@/lib/validation';

const registerSchema = z.object({
  fullName: z
    .string()
    .refine((value) => value.trim().length > 0, 'Ad Soyad gerekli.')
    .refine((value) => value.trim().length <= 100, 'Ad Soyad en fazla 100 karakter olabilir.')
    .refine((value) => fullNamePattern.test(value.trim()), 'Ad Soyad sadece harf ve boşluk içerebilir.'),
  email: emailField(),
  password: z.string().min(6, 'Şifre en az 6 karakter olmalı.').max(100, 'Şifre en fazla 100 karakter olabilir.'),
  contactPhone: optionalPhoneField(),
  city: optionalTrimmedText('Şehir', 100),
  district: optionalTrimmedText('İlçe', 100),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterScreen() {
  const { signUp } = useAuth();
  const { redirectTo } = useLocalSearchParams<{ redirectTo?: string }>();
  const bottomPadding = useSafeBottomPadding(28);
  const [error, setFormError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      contactPhone: '',
      city: '',
      district: '',
    },
    mode: 'onTouched',
    resolver: zodResolver(registerSchema),
  });

  const submit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      const session = await signUp({
        fullName: values.fullName.trim(),
        email: values.email.trim(),
        password: values.password,
        contactPhone: emptyToUndefined(values.contactPhone),
        city: emptyToUndefined(values.city),
        district: emptyToUndefined(values.district),
      });
      router.replace(getPostAuthRedirectTarget(session.user.role, redirectTo) as Href);
    } catch (submitError) {
      const emailError = getApiFieldError(submitError, 'email');
      const phoneError = getApiFieldError(submitError, 'contactPhone');
      if (emailError) {
        setError('email', { type: 'server', message: emailError });
      }
      if (phoneError) {
        setError('contactPhone', { type: 'server', message: phoneError });
      }
      if (!emailError && !phoneError) {
        setFormError(getApiErrorMessage(submitError, 'Lütfen bilgileri kontrol et.'));
      }
    }
  });

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
      <ScrollView contentContainerStyle={[styles.container, { paddingBottom: bottomPadding }]} keyboardShouldPersistTaps="handled">
        <LinearGradient colors={['#fb923c', '#f97316', '#f43f5e']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
          <View style={styles.heroPatternOne} />
          <View style={styles.heroPatternTwo} />
          <View style={styles.logoWrap}>
            <Image source={require('../../assets/images/icon.png')} style={styles.logo} />
          </View>
          <Text style={styles.brand}>BİR YUVA BİR DOST</Text>
          <Text style={styles.heroTitle}>Yuva ağına katıl</Text>
          <Text style={styles.heroText}>İlan oluşturmak, başvuru yapmak ve mesajlaşmak için hesabını oluştur.</Text>
        </LinearGradient>

        <View style={styles.card}>
          <View style={styles.heading}>
            <Text style={styles.title}>Yeni hesap</Text>
            <Text style={styles.subtitle}>Bilgilerin ilan sahipleri ve başvuranlarla güvenli iletişim için kullanılır.</Text>
          </View>

          {error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorTitle}>Kayıt başarısız</Text>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <Controller
            control={control}
            name="fullName"
            render={({ field: { onBlur, onChange, value } }) => (
              <Field label="Ad Soyad" value={value} onBlur={onBlur} onChangeText={onChange} leftIcon={<UserRound color={colors.subtle} size={19} />} error={errors.fullName?.message} />
            )}
          />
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
                rightAccessory={
                  <Pressable onPress={() => setShowPassword((current) => !current)} hitSlop={10}>
                    {showPassword ? <EyeOff color={colors.muted} size={20} /> : <Eye color={colors.muted} size={20} />}
                  </Pressable>
                }
                error={errors.password?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="contactPhone"
            render={({ field: { onBlur, onChange, value } }) => (
              <Field
                label="Telefon"
                value={value}
                onBlur={onBlur}
                onChangeText={onChange}
                keyboardType="phone-pad"
                leftIcon={<Phone color={colors.subtle} size={19} />}
                error={errors.contactPhone?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="city"
            render={({ field: { onChange, value } }) => <CitySelect label="Şehir" value={value} onChange={onChange} placeholder="Şehir seç" error={errors.city?.message} />}
          />
          <Controller
            control={control}
            name="district"
            render={({ field: { onBlur, onChange, value } }) => (
              <Field label="İlçe" value={value} onBlur={onBlur} onChangeText={onChange} leftIcon={<MapPin color={colors.subtle} size={19} />} error={errors.district?.message} />
            )}
          />
          <Button title="Kayıt Ol" loading={isSubmitting} onPress={submit} />

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>veya</Text>
            <View style={styles.dividerLine} />
          </View>

          <Button
            title="Zaten hesabım var"
            variant="secondary"
            onPress={() => router.push({ pathname: '/login', params: { redirectTo: getRedirectTarget(redirectTo) } })}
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
  heroText: { color: 'rgba(255,255,255,0.86)', fontSize: 15, lineHeight: 22, marginTop: 8, maxWidth: 300 },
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
  heading: { gap: 6, marginBottom: 6 },
  title: { color: colors.ink, fontSize: 25, fontWeight: '900' },
  subtitle: { color: colors.muted, fontSize: 14, lineHeight: 20 },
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
  divider: { alignItems: 'center', flexDirection: 'row', gap: 10, marginVertical: 8 },
  dividerLine: { backgroundColor: colors.line, flex: 1, height: 1 },
  dividerText: { color: colors.subtle, fontSize: 12, fontWeight: '800' },
});
