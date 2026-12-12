import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { Colors } from '../../src/theme/colors';
import { LuxuryButton } from '../../src/components/LuxuryButton';
import { HeaderBar } from '../../src/components/HeaderBar';
import { FieldError } from '../../src/components/StatusViews';
import { useAuthStore } from '../../src/store/authStore';
import { apiError } from '../../src/services/api';
import { notify } from '../../src/services/ui';

const RESEND_COOLDOWN_S = 60;

type Field = 'code' | 'password' | 'confirm' | 'form';

export default function OtpScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ email?: string; message?: string }>();
  const email = typeof params.email === 'string' ? params.email.trim() : '';
  const initialMessage = typeof params.message === 'string' ? params.message : '';

  const resetPassword = useAuthStore((s) => s.resetPassword);
  const requestPasswordReset = useAuthStore((s) => s.requestPasswordReset);

  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [info, setInfo] = useState(initialMessage);
  const [cooldown, setCooldown] = useState(initialMessage ? RESEND_COOLDOWN_S : 0);
  const passwordRef = useRef<TextInput>(null);
  const confirmRef = useRef<TextInput>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  if (!email) return <Redirect href="/auth/forgot-password" />;

  const clear = (f: Field) => {
    if (errors[f] || errors.form) setErrors((e) => ({ ...e, [f]: undefined, form: undefined }));
  };

  const validate = () => {
    const next: Partial<Record<Field, string>> = {};
    if (!/^\d{6}$/.test(code.trim())) next.code = 'Enter the 6-digit code from the email.';
    if (password.length < 8) next.password = 'Password must be at least 8 characters.';
    else if (password.length > 128) next.password = 'Password must be 128 characters or fewer.';
    else if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password))
      next.password = 'Password must contain at least one letter and one number.';
    if (!confirm) next.confirm = 'Confirm your new password.';
    else if (confirm !== password) next.confirm = 'Passwords do not match.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleReset = async () => {
    if (submitting || !validate()) return;
    setSubmitting(true);
    try {
      await resetPassword(email, code.trim(), password);
      notify('Password updated', 'Your new password is set and you are now signed in.');
      router.replace('/home');
    } catch (err) {
      setErrors({ form: apiError(err, 'Could not reset your password. Please try again.') });
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (resending || cooldown > 0) return;
    setResending(true);
    try {
      const message = await requestPasswordReset(email);
      setInfo(message);
      setCode('');
      setCooldown(RESEND_COOLDOWN_S);
    } catch (err) {
      notify('Could not resend code', apiError(err));
    } finally {
      setResending(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <HeaderBar title="ENTER CODE" subtitle="CHOOSE A NEW PASSWORD" />

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {info ? (
          <View style={styles.infoBox} accessibilityLiveRegion="polite">
            <Text style={styles.infoText}>{info}</Text>
          </View>
        ) : null}

        <Text style={styles.instruction}>
          Enter the 6-digit code sent to <Text style={styles.email}>{email}</Text>. Codes expire after 15 minutes.
        </Text>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>RESET CODE</Text>
          <TextInput
            style={[styles.otpInput, errors.code && styles.inputError]}
            value={code}
            onChangeText={(t) => {
              setCode(t.replace(/\D/g, '').slice(0, 6));
              clear('code');
            }}
            keyboardType="number-pad"
            maxLength={6}
            textAlign="center"
            autoComplete="one-time-code"
            textContentType="oneTimeCode"
            returnKeyType="next"
            onSubmitEditing={() => passwordRef.current?.focus()}
            placeholder="••••••"
            placeholderTextColor={Colors.textDim}
            accessibilityLabel="6-digit reset code"
            editable={!submitting}
          />
          <FieldError message={errors.code} />
          <TouchableOpacity
            onPress={handleResend}
            disabled={resending || cooldown > 0}
            accessibilityRole="button"
            accessibilityLabel={cooldown > 0 ? `Resend code available in ${cooldown} seconds` : 'Resend code'}
            accessibilityState={{ disabled: resending || cooldown > 0 }}
            style={styles.resendBtn}
            hitSlop={8}
          >
            <Text style={[styles.resendText, (resending || cooldown > 0) && styles.resendDisabled]}>
              {resending ? 'SENDING…' : cooldown > 0 ? `RESEND CODE IN ${cooldown}s` : 'RESEND CODE'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>NEW PASSWORD</Text>
          <TextInput
            ref={passwordRef}
            style={[styles.input, errors.password && styles.inputError]}
            value={password}
            onChangeText={(t) => {
              setPassword(t);
              clear('password');
            }}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="new-password"
            textContentType="newPassword"
            returnKeyType="next"
            onSubmitEditing={() => confirmRef.current?.focus()}
            placeholder="At least 8 characters, a letter and a number"
            placeholderTextColor={Colors.textDim}
            accessibilityLabel="New password"
            maxLength={128}
            editable={!submitting}
          />
          <FieldError message={errors.password} />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>CONFIRM NEW PASSWORD</Text>
          <TextInput
            ref={confirmRef}
            style={[styles.input, errors.confirm && styles.inputError]}
            value={confirm}
            onChangeText={(t) => {
              setConfirm(t);
              clear('confirm');
            }}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="new-password"
            textContentType="newPassword"
            returnKeyType="go"
            onSubmitEditing={handleReset}
            placeholder="Repeat your new password"
            placeholderTextColor={Colors.textDim}
            accessibilityLabel="Confirm new password"
            maxLength={128}
            editable={!submitting}
          />
          <FieldError message={errors.confirm} />
        </View>

        {errors.form ? (
          <View style={styles.formError} accessibilityLiveRegion="polite">
            <FieldError message={errors.form} />
          </View>
        ) : null}

        <LuxuryButton title="RESET PASSWORD" onPress={handleReset} loading={submitting} variant="primary" size="lg" />
        <LuxuryButton
          title="USE A DIFFERENT EMAIL"
          onPress={() => router.replace({ pathname: '/auth/forgot-password', params: { email } })}
          variant="ghost"
          size="md"
          disabled={submitting}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: 28, gap: 20, paddingBottom: 48 },
  infoBox: {
    borderWidth: 1,
    borderColor: Colors.goldBorder,
    backgroundColor: Colors.goldGlow,
    padding: 12,
    borderRadius: 8,
  },
  infoText: { color: Colors.textSecondary, fontSize: 12, lineHeight: 18 },
  instruction: { fontSize: 13, color: Colors.textSecondary, lineHeight: 20 },
  email: { color: Colors.goldLight },
  inputGroup: { gap: 8 },
  inputLabel: { fontSize: 10, fontWeight: '600', letterSpacing: 1.5, color: Colors.textMuted },
  otpInput: {
    backgroundColor: Colors.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.goldBorder,
    paddingVertical: 16,
    color: Colors.goldLight,
    fontSize: 26,
    letterSpacing: 12,
    fontWeight: '600',
  },
  input: {
    backgroundColor: Colors.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: Colors.textPrimary,
    fontSize: 14,
  },
  inputError: { borderColor: Colors.error },
  resendBtn: { alignSelf: 'flex-end', paddingVertical: 4 },
  resendText: { fontSize: 10, letterSpacing: 1.2, color: Colors.goldLight, fontWeight: '700' },
  resendDisabled: { color: Colors.textDim },
  formError: {
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.35)',
    backgroundColor: 'rgba(239, 68, 68, 0.08)',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingBottom: 8,
  },
});
