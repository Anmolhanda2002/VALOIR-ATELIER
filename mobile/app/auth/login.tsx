import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../src/theme/colors';
import { LuxuryButton } from '../../src/components/LuxuryButton';
import { FieldError } from '../../src/components/StatusViews';
import { useAuthStore } from '../../src/store/authStore';
import { apiError } from '../../src/services/api';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginScreen() {
  const router = useRouter();
  const login = useAuthStore((s) => s.login);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});
  const [submitting, setSubmitting] = useState(false);
  const passwordRef = useRef<TextInput>(null);

  const validate = () => {
    const next: typeof errors = {};
    if (!email.trim()) next.email = 'Enter your email address.';
    else if (!EMAIL_RE.test(email.trim())) next.email = 'Enter a valid email address.';
    if (!password) next.password = 'Enter your password.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleLogin = async () => {
    if (submitting || !validate()) return;
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      router.replace('/home');
    } catch (err) {
      setErrors({ form: apiError(err, 'Could not sign in. Please try again.') });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text style={styles.brandTitle} accessibilityRole="header">VALOIR</Text>
          <Text style={styles.subTitle}>ENTER THE ATELIER</Text>
        </View>

        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>EMAIL ADDRESS</Text>
            <TextInput
              style={[styles.input, errors.email && styles.inputError]}
              value={email}
              onChangeText={(t) => {
                setEmail(t);
                if (errors.email || errors.form) setErrors((e) => ({ ...e, email: undefined, form: undefined }));
              }}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="emailAddress"
              keyboardType="email-address"
              returnKeyType="next"
              onSubmitEditing={() => passwordRef.current?.focus()}
              placeholder="you@example.com"
              placeholderTextColor={Colors.textDim}
              accessibilityLabel="Email address"
              editable={!submitting}
            />
            <FieldError message={errors.email} />
          </View>

          <View style={styles.inputGroup}>
            <View style={styles.passRow}>
              <Text style={styles.inputLabel}>PASSWORD</Text>
              <TouchableOpacity
                onPress={() => router.push('/auth/forgot-password')}
                accessibilityRole="link"
                accessibilityLabel="Forgot password?"
                hitSlop={8}
              >
                <Text style={styles.forgotText}>FORGOT PASSWORD?</Text>
              </TouchableOpacity>
            </View>
            <TextInput
              ref={passwordRef}
              style={[styles.input, errors.password && styles.inputError]}
              value={password}
              onChangeText={(t) => {
                setPassword(t);
                if (errors.password || errors.form) setErrors((e) => ({ ...e, password: undefined, form: undefined }));
              }}
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="current-password"
              textContentType="password"
              returnKeyType="go"
              onSubmitEditing={handleLogin}
              placeholder="Your password"
              placeholderTextColor={Colors.textDim}
              accessibilityLabel="Password"
              editable={!submitting}
            />
            <FieldError message={errors.password} />
          </View>

          {errors.form ? (
            <View style={styles.formError} accessibilityLiveRegion="polite">
              <FieldError message={errors.form} />
            </View>
          ) : null}

          <LuxuryButton title="SIGN IN" onPress={handleLogin} loading={submitting} variant="primary" size="lg" />
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>DON'T HAVE AN ACCOUNT?</Text>
          <TouchableOpacity
            onPress={() => router.push('/auth/register')}
            accessibilityRole="link"
            accessibilityLabel="Create account"
            hitSlop={8}
          >
            <Text style={styles.signupText}>CREATE ACCOUNT</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { flexGrow: 1, padding: 32, paddingTop: 80, justifyContent: 'center' },
  header: { alignItems: 'center', marginBottom: 40 },
  brandTitle: { fontFamily: 'serif', fontSize: 36, letterSpacing: 8, color: Colors.textPrimary, marginBottom: 6 },
  subTitle: { fontSize: 10, letterSpacing: 3, color: Colors.goldLight, fontWeight: '600' },
  form: { gap: 20 },
  inputGroup: { gap: 8 },
  passRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  inputLabel: { fontSize: 10, fontWeight: '600', letterSpacing: 1.5, color: Colors.textMuted },
  forgotText: { fontSize: 10, letterSpacing: 1, color: Colors.goldLight },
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
  formError: {
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.35)',
    backgroundColor: 'rgba(239, 68, 68, 0.08)',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingBottom: 8,
  },
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, marginTop: 40 },
  footerText: { fontSize: 10, letterSpacing: 1, color: Colors.textMuted },
  signupText: { fontSize: 10, fontWeight: '700', letterSpacing: 1, color: Colors.gold },
});
