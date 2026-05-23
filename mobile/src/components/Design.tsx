import { LinearGradient } from 'expo-linear-gradient';
import React, { ReactNode, createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  ScrollViewProps,
  StyleSheet,
  StyleProp,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export const colors = {
  background: '#fff7ed',
  backgroundSoft: '#fffaf4',
  surface: '#ffffff',
  surfaceSoft: '#fffaf6',
  ink: '#201a16',
  muted: '#7b7169',
  subtle: '#a59b92',
  line: '#f0dfd2',
  lineStrong: '#ffd2b8',
  primary: '#f97316',
  primaryDark: '#c2410c',
  primarySoft: '#fff1e6',
  rose: '#f43f5e',
  amber: '#f59e0b',
  teal: '#0f766e',
  danger: '#dc2626',
  success: '#16835f',
  blue: '#2563eb',
};

const primaryGradient = [colors.primary, colors.primaryDark] as const;
const warmGradient = ['#fff7ed', '#fff1e6'] as const;

type ToastTone = 'success' | 'error' | 'info';
type ToastInput = {
  title: string;
  description?: string;
  tone?: ToastTone;
};
type ToastContextValue = {
  showToast: (toast: ToastInput) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState<(ToastInput & { id: number; tone: ToastTone }) | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((nextToast: ToastInput) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    setToast({
      id: Date.now(),
      tone: nextToast.tone || 'info',
      title: nextToast.title,
      description: nextToast.description,
    });

    timeoutRef.current = setTimeout(() => {
      setToast(null);
      timeoutRef.current = null;
    }, 3200);
  }, []);

  const value = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toast ? (
        <Pressable
          key={toast.id}
          onPress={() => setToast(null)}
          style={[
            styles.toast,
            styles[`toast_${toast.tone}`],
            {
              bottom: Math.max(insets.bottom, 12) + 14,
            },
          ]}
        >
          <View style={[styles.toastMark, styles[`toastMark_${toast.tone}`]]}>
            <Text style={styles.toastMarkText}>{toast.tone === 'success' ? '✓' : toast.tone === 'error' ? '!' : 'i'}</Text>
          </View>
          <View style={styles.toastContent}>
            <Text style={styles.toastTitle}>{toast.title}</Text>
            {toast.description ? <Text style={styles.toastDescription}>{toast.description}</Text> : null}
          </View>
        </Pressable>
      ) : null}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    return {
      showToast: () => undefined,
    } satisfies ToastContextValue;
  }
  return context;
}

export function useSafeBottomPadding(extra = 24, minimum = 12) {
  const insets = useSafeAreaInsets();
  return Math.max(insets.bottom, minimum) + extra;
}

export function ScreenScrollView({
  contentContainerStyle,
  bottomExtra = 24,
  children,
  ...props
}: ScrollViewProps & { bottomExtra?: number }) {
  const paddingBottom = useSafeBottomPadding(bottomExtra);

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={[contentContainerStyle, { paddingBottom }]}
      {...props}
    >
      {children}
    </ScrollView>
  );
}

interface ButtonProps {
  title: string;
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  disabled?: boolean;
  loading?: boolean;
  icon?: ReactNode;
}

export function Button({ title, onPress, variant = 'primary', disabled, loading, icon }: ButtonProps) {
  const isPrimary = variant === 'primary' || variant === 'danger';
  const gradientColors = variant === 'danger' ? ['#ef4444', colors.danger] as const : primaryGradient;

  return (
    <Pressable
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        !isPrimary && styles[`button_${variant}`],
        (disabled || loading) && styles.buttonDisabled,
        pressed && !disabled && styles.pressed,
      ]}
    >
      {isPrimary ? (
        <LinearGradient colors={gradientColors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.buttonGradient}>
          {loading ? <ActivityIndicator color="#fff" /> : icon}
          <Text style={[styles.buttonText, styles.buttonText_primary]}>{title}</Text>
        </LinearGradient>
      ) : (
        <>
          {loading ? <ActivityIndicator color={colors.primary} /> : icon}
          <Text style={[styles.buttonText, styles[`buttonText_${variant}`]]}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}

interface FieldProps extends TextInputProps {
  label: string;
  error?: string;
  leftIcon?: ReactNode;
  rightAccessory?: ReactNode;
}

export function Field({ label, error, style, leftIcon, rightAccessory, ...props }: FieldProps) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputShell, error && styles.inputError, props.multiline && styles.textareaShell]}>
        {leftIcon ? <View style={styles.inputIcon}>{leftIcon}</View> : null}
        <TextInput
          placeholderTextColor={colors.subtle}
          style={[
            styles.input,
            props.multiline && styles.textarea,
            leftIcon ? styles.inputWithIcon : null,
            rightAccessory ? styles.inputWithRightAccessory : null,
            style,
          ]}
          {...props}
        />
        {rightAccessory ? <View style={styles.rightAccessory}>{rightAccessory}</View> : null}
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

export function Section({ children, title, description }: { children: ReactNode; title?: string; description?: string }) {
  return (
    <View style={styles.section}>
      {title || description ? (
        <View style={styles.sectionHeader}>
          {title ? <Text style={styles.sectionTitle}>{title}</Text> : null}
          {description ? <Text style={styles.sectionDescription}>{description}</Text> : null}
        </View>
      ) : null}
      {children}
    </View>
  );
}

export function Badge({ label, tone = 'neutral' }: { label: string; tone?: 'neutral' | 'orange' | 'green' | 'red' | 'blue' | 'amber' }) {
  return (
    <View style={[styles.badge, styles[`badge_${tone}`]]}>
      <Text style={[styles.badgeText, styles[`badgeText_${tone}`]]}>{label}</Text>
    </View>
  );
}

export function MetricCard({ label, value, icon, tone = 'orange' }: { label: string; value: string | number; icon?: ReactNode; tone?: 'orange' | 'green' | 'red' | 'blue' | 'amber' }) {
  return (
    <View style={[styles.metricCard, styles[`metric_${tone}`]]}>
      <View style={styles.metricIcon}>{icon}</View>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

export function Notice({
  title,
  description,
  tone = 'info',
}: {
  title: string;
  description?: string;
  tone?: ToastTone;
}) {
  return (
    <View style={[styles.notice, styles[`notice_${tone}`]]}>
      <Text style={[styles.noticeTitle, styles[`noticeTitle_${tone}`]]}>{title}</Text>
      {description ? <Text style={styles.noticeDescription}>{description}</Text> : null}
    </View>
  );
}

export function SkeletonBox({
  height,
  width = '100%',
  radius = 14,
  style,
}: {
  height: number;
  width?: ViewStyle['width'];
  radius?: number;
  style?: StyleProp<ViewStyle>;
}) {
  return <View style={[styles.skeletonBox, { borderRadius: radius, height, width }, style]} />;
}

export function SkeletonList({
  count = 4,
  variant = 'post',
  withHeader,
}: {
  count?: number;
  variant?: 'post' | 'row' | 'panel';
  withHeader?: boolean;
}) {
  return (
    <ScrollView contentContainerStyle={styles.skeletonScreen} showsVerticalScrollIndicator={false}>
      {withHeader ? (
        <View style={styles.skeletonHero}>
          <SkeletonBox height={28} width={118} radius={999} />
          <SkeletonBox height={38} width="74%" radius={12} />
          <SkeletonBox height={16} width="92%" radius={8} />
          <View style={styles.skeletonLineRow}>
            <SkeletonBox height={34} width={96} radius={14} />
            <SkeletonBox height={34} width={112} radius={14} />
          </View>
        </View>
      ) : null}
      {Array.from({ length: count }).map((_, index) => {
        if (variant === 'row') {
          return (
            <View key={index} style={styles.skeletonRowCard}>
              <SkeletonBox height={48} width={48} radius={999} />
              <View style={styles.skeletonFlex}>
                <SkeletonBox height={16} width="72%" />
                <SkeletonBox height={13} width="92%" />
                <SkeletonBox height={13} width="48%" />
              </View>
            </View>
          );
        }

        if (variant === 'panel') {
          return (
            <View key={index} style={styles.skeletonPanel}>
              <View style={styles.skeletonLineRow}>
                <SkeletonBox height={74} width="48%" radius={18} />
                <SkeletonBox height={74} width="48%" radius={18} />
              </View>
              <SkeletonBox height={18} width="64%" />
              <SkeletonBox height={14} width="88%" />
              <SkeletonBox height={42} width="100%" radius={14} />
            </View>
          );
        }

        return (
          <View key={index} style={styles.skeletonPostCard}>
            <SkeletonBox height={210} radius={22} />
            <View style={styles.skeletonPostBody}>
              <SkeletonBox height={20} width="76%" />
              <SkeletonBox height={14} width="94%" />
              <SkeletonBox height={14} width="62%" />
              <View style={styles.skeletonLineRow}>
                <SkeletonBox height={28} width={112} radius={999} />
                <SkeletonBox height={28} width={92} radius={999} />
              </View>
            </View>
          </View>
        );
      })}
    </ScrollView>
  );
}

export function LoadingState({ label = 'Yükleniyor...' }: { label?: string }) {
  return (
    <LinearGradient colors={warmGradient} style={styles.state}>
      <View style={styles.stateSpinner}>
        <ActivityIndicator color={colors.primary} />
      </View>
      <Text style={styles.stateText}>{label}</Text>
    </LinearGradient>
  );
}

export function EmptyState({ title, description, icon }: { title: string; description?: string; icon?: ReactNode }) {
  return (
    <View style={styles.empty}>
      <LinearGradient colors={warmGradient} style={styles.emptyIcon}>
        {icon || <Text style={styles.emptyGlyph}>♡</Text>}
      </LinearGradient>
      <Text style={styles.emptyTitle}>{title}</Text>
      {description ? <Text style={styles.emptyDescription}>{description}</Text> : null}
    </View>
  );
}

export function ErrorState({
  title = 'Bir şey ters gitti',
  description,
  actionLabel = 'Tekrar Dene',
  onRetry,
}: {
  title?: string;
  description?: string;
  actionLabel?: string;
  onRetry?: () => void;
}) {
  return (
    <View style={styles.stateWrap}>
      <View style={styles.errorIcon}>
        <Text style={styles.errorGlyph}>!</Text>
      </View>
      <Text style={styles.errorTitle}>{title}</Text>
      {description ? <Text style={styles.emptyDescription}>{description}</Text> : null}
      {onRetry ? <Button title={actionLabel} variant="secondary" onPress={onRetry} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    borderRadius: 16,
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    minHeight: 48,
    overflow: 'hidden',
  },
  buttonGradient: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: 18,
    paddingVertical: 13,
  },
  button_secondary: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.lineStrong,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  button_ghost: {
    backgroundColor: 'transparent',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  buttonDisabled: { opacity: 0.55 },
  buttonText: { fontSize: 15, fontWeight: '900' },
  buttonText_primary: { color: '#fff' },
  buttonText_secondary: { color: colors.primaryDark },
  buttonText_ghost: { color: colors.primaryDark },
  pressed: { opacity: 0.86, transform: [{ scale: 0.99 }] },
  fieldWrap: { gap: 7, marginBottom: 10 },
  label: { color: colors.ink, fontSize: 13, fontWeight: '900' },
  inputShell: {
    alignItems: 'center',
    backgroundColor: '#fffaf6',
    borderColor: colors.line,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    minHeight: 50,
  },
  textareaShell: { alignItems: 'flex-start', minHeight: 116 },
  inputIcon: { alignItems: 'center', height: 50, justifyContent: 'center', marginLeft: 14, width: 24 },
  input: {
    color: colors.ink,
    flex: 1,
    fontSize: 15,
    minHeight: 50,
    paddingHorizontal: 14,
  },
  inputWithIcon: { paddingLeft: 10 },
  inputWithRightAccessory: { paddingRight: 8 },
  textarea: {
    minHeight: 116,
    paddingTop: 13,
    textAlignVertical: 'top',
  },
  rightAccessory: { alignItems: 'center', justifyContent: 'center', paddingRight: 12 },
  inputError: { borderColor: colors.danger },
  errorText: { color: colors.danger, fontSize: 12, fontWeight: '800' },
  section: {
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderColor: 'rgba(255,210,184,0.7)',
    borderRadius: 22,
    borderWidth: 1,
    gap: 13,
    padding: 16,
    shadowColor: '#f97316',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
    elevation: 3,
  },
  sectionHeader: { gap: 4 },
  sectionTitle: { color: colors.ink, fontSize: 17, fontWeight: '900' },
  sectionDescription: { color: colors.muted, fontSize: 13, lineHeight: 19 },
  badge: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  badge_neutral: { backgroundColor: '#f1ece6' },
  badge_orange: { backgroundColor: '#fff0e5' },
  badge_green: { backgroundColor: '#e9f8f1' },
  badge_red: { backgroundColor: '#fee2e2' },
  badge_blue: { backgroundColor: '#e8f0ff' },
  badge_amber: { backgroundColor: '#fef3c7' },
  badgeText: { fontSize: 12, fontWeight: '900' },
  badgeText_neutral: { color: colors.muted },
  badgeText_orange: { color: colors.primaryDark },
  badgeText_green: { color: colors.success },
  badgeText_red: { color: colors.danger },
  badgeText_blue: { color: colors.blue },
  badgeText_amber: { color: '#92400e' },
  metricCard: {
    borderRadius: 18,
    flex: 1,
    minWidth: '47%',
    padding: 14,
  },
  metric_orange: { backgroundColor: '#fff1e6' },
  metric_green: { backgroundColor: '#e9f8f1' },
  metric_red: { backgroundColor: '#fee2e2' },
  metric_blue: { backgroundColor: '#e8f0ff' },
  metric_amber: { backgroundColor: '#fef3c7' },
  metricIcon: { minHeight: 22 },
  metricValue: { color: colors.ink, fontSize: 24, fontWeight: '900', marginTop: 8 },
  metricLabel: { color: colors.muted, fontSize: 12, fontWeight: '800', marginTop: 2 },
  state: {
    alignItems: 'center',
    flex: 1,
    gap: 14,
    justifyContent: 'center',
    padding: 32,
  },
  stateSpinner: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 18,
    height: 52,
    justifyContent: 'center',
    shadowColor: '#f97316',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 14,
    width: 52,
  },
  stateText: { color: colors.muted, fontWeight: '800' },
  notice: {
    borderRadius: 16,
    borderWidth: 1,
    gap: 4,
    padding: 13,
  },
  notice_error: { backgroundColor: '#fee2e2', borderColor: '#fecaca' },
  notice_info: { backgroundColor: '#e8f0ff', borderColor: '#c7d2fe' },
  notice_success: { backgroundColor: '#e9f8f1', borderColor: '#bbf7d0' },
  noticeTitle: { fontSize: 13, fontWeight: '900' },
  noticeTitle_error: { color: colors.danger },
  noticeTitle_info: { color: colors.blue },
  noticeTitle_success: { color: colors.success },
  noticeDescription: { color: colors.muted, fontSize: 13, lineHeight: 19 },
  empty: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderColor: 'rgba(255,210,184,0.75)',
    borderRadius: 22,
    borderWidth: 1,
    padding: 26,
    shadowColor: '#f97316',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.06,
    shadowRadius: 18,
    elevation: 2,
  },
  emptyIcon: {
    alignItems: 'center',
    borderRadius: 18,
    height: 58,
    justifyContent: 'center',
    marginBottom: 14,
    width: 58,
  },
  emptyGlyph: { color: colors.primary, fontSize: 26, fontWeight: '900' },
  emptyTitle: { color: colors.ink, fontSize: 17, fontWeight: '900', textAlign: 'center' },
  emptyDescription: { color: colors.muted, lineHeight: 20, marginTop: 8, textAlign: 'center' },
  stateWrap: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 22,
    borderWidth: 1,
    gap: 12,
    margin: 16,
    padding: 24,
  },
  errorIcon: {
    alignItems: 'center',
    backgroundColor: '#fee2e2',
    borderRadius: 16,
    height: 52,
    justifyContent: 'center',
    width: 52,
  },
  errorGlyph: { color: colors.danger, fontSize: 24, fontWeight: '900' },
  errorTitle: { color: colors.danger, fontSize: 17, fontWeight: '900', textAlign: 'center' },
  toast: {
    alignItems: 'center',
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    left: 16,
    padding: 13,
    position: 'absolute',
    right: 16,
    shadowColor: '#201a16',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 20,
    elevation: 8,
    zIndex: 999,
  },
  toast_success: { backgroundColor: '#f0fdf4', borderColor: '#bbf7d0' },
  toast_error: { backgroundColor: '#fef2f2', borderColor: '#fecaca' },
  toast_info: { backgroundColor: '#fff7ed', borderColor: colors.lineStrong },
  toastMark: {
    alignItems: 'center',
    borderRadius: 999,
    height: 34,
    justifyContent: 'center',
    width: 34,
  },
  toastMark_success: { backgroundColor: '#dcfce7' },
  toastMark_error: { backgroundColor: '#fee2e2' },
  toastMark_info: { backgroundColor: colors.primarySoft },
  toastMarkText: { color: colors.ink, fontSize: 14, fontWeight: '900' },
  toastContent: { flex: 1, gap: 2 },
  toastTitle: { color: colors.ink, fontSize: 14, fontWeight: '900' },
  toastDescription: { color: colors.muted, fontSize: 12, fontWeight: '700', lineHeight: 17 },
  skeletonScreen: { gap: 16, padding: 16, paddingBottom: 32 },
  skeletonHero: {
    backgroundColor: 'rgba(255,255,255,0.72)',
    borderColor: colors.line,
    borderRadius: 26,
    borderWidth: 1,
    gap: 13,
    padding: 18,
  },
  skeletonBox: { backgroundColor: '#f1e3d7', overflow: 'hidden' },
  skeletonLineRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  skeletonPostCard: {
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderColor: 'rgba(255,210,184,0.75)',
    borderRadius: 24,
    borderWidth: 1,
    overflow: 'hidden',
  },
  skeletonPostBody: { gap: 10, padding: 16 },
  skeletonRowCard: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    padding: 14,
  },
  skeletonPanel: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 22,
    borderWidth: 1,
    gap: 12,
    padding: 16,
  },
  skeletonFlex: { flex: 1, gap: 8 },
});
