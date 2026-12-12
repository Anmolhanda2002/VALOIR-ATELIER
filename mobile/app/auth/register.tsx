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
import { HeaderBar } from '../../src/components/HeaderBar';
import { FieldError } from '../../src/components/StatusViews';
import { useAuthStore } from '../../src/store/authStore';
import { apiError } from '../../src/services/api';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Field = 'name' | 'email' | 'password' | 'confirm' | 'form';

export default function RegisterScreen() {
  const router = useRouter();
  const register = useAuthStore((s) => s.register);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const emailRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);
  const confirmRef = useRef<TextInput>(null);

  const rules = [
    { label: 'At least 8 characters', ok: password.length >= 8 },
    { label: 'Contains a letter', ok: /[A-Za-z]/.test(password) },
    { label: 'Contains a number', ok: /[0-9]/.test(password) },
  ];

  const clear = (f: Field) => {
    if (errors[f] || errors.form) setErrors((e) => ({ ...e, [f]: undefined, form: undefined }));
  };

  const validate = () => {
    const next: Partial<Record<Field, string>> = {};
    const n = name.trim();
    if (n.length < 2) next.name = 'Enter your name (at least 2 characters).';
    else if (n.length > 80) next.name = 'Name must be 80 characters or fewer.';
    if (!email.trim()) next.email = 'Enter your email address.';
    else if (!EMAIL_RE.test(email.trim())) next.email = 'Enter a valid email address.';
    if (password.length < 8) next.password = 'Password must be at least 8 characters.';
    else if (password.length > 128) next.password = 'Password must be 128 characters or fewer.';
    else if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password))
      next.password = 'Password must contain at least one letter and one number.';
    if (!confirm) next.confirm = 'Confirm your password.';
    else if (confirm !== password) next.confirm = 'Passwords do not match.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleRegister = async () => {
    if (submitting || !validate()) return;
    setSubmitting(true);
    try {
      await register(name.trim(), email.trim(), password);
      router.replace('/home');
    } catch (err) {
      setErrors({ form: apiError(err, 'Could not create your account. Please try again.') });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <HeaderBar title="CREATE ACCOUNT" subtitle="JOIN VALOIR ATELIER" />

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>FULL NAME</Text>
          <TextInput
            style={[styles.input, errors.name && styles.inputError]}
            value={name}
            onChangeText={(t) => {
              setName(t);
              clear('name');
            }}
            autoCapitalize="words"
            autoComplete="name"
            textContentType="name"
            returnKeyType="next"
            onSubmitEditing={() => emailRef.current?.focus()}
            placeholder="Your name"
            placeholderTextColor={Colors.textDim}
            accessibilityLabel="Full name"
            maxLength={80}
            editable={!submitting}
          />
          <FieldError message={errors.name} />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>EMAIL ADDRESS</Text>
          <TextInput
            ref={emailRef}
            style={[styles.input, errors.email && styles.inputError]}
            value={email}
            onChangeText={(t) => {
              setEmail(t);
              clear('email');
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
          <Text style={styles.inputLabel}>PASSWORD</Text>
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
            placeholder="Create a password"
            placeholderTextColor={Colors.textDim}
            accessibilityLabel="Password"
            maxLength={128}
            editable={!submitting}
          />
          <View style={styles.rules}>
            {rules.map((r) => (
              <Text
                key={r.label}
                style={[styles.rule, r.ok && styles.ruleOk]}
                accessibilityLabel={`${r.label}: ${r.ok ? 'met' : 'not met'}`}
              >
                {r.ok ? '✓' : '·'} {r.label}
              </Text>
            ))}
          </View>
          <FieldError message={errors.password} />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>CONFIRM PASSWORD</Text>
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
            onSubmitEditing={handleRegister}
            placeholder="Repeat your password"
            placeholderTextColor={Colors.textDim}
            accessibilityLabel="Confirm password"
            maxLength={128}
            editable={!submitting}
          />
          <FieldError message={errors.confirm} />
        </View>

        <Text style={styles.consent}>
          By creating an account you agree to the VALOIR Atelier Terms of Service and Privacy Policy. Photos you
          upload are used only to create your designs and try-ons, and you can delete them at any time in Settings.
        </Text>

        {errors.form ? (
          <View style={styles.formError} accessibilityLiveRegion="polite">
            <FieldError message={errors.form} />
          </View>
        ) : null}

        <LuxuryButton title="CREATE ACCOUNT" onPress={handleRegister} loading={submitting} variant="primary" size="lg" />

        <View style={styles.footer}>
          <Text style={styles.footerText}>ALREADY HAVE AN ACCOUNT?</Text>
          <TouchableOpacity
            onPress={() => router.replace('/auth/login')}
            accessibilityRole="link"
            accessibilityLabel="Sign in"
            hitSlop={8}
          >
            <Text style={styles.linkText}>SIGN IN</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: 28, gap: 18, paddingBottom: 48 },
  inputGroup: { gap: 8 },
  inputLabel: { fontSize: 10, fontWeight: '600', letterSpacing: 1.5, color: Colors.textMuted },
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
  rules: { gap: 2, marginTop: 2 },
  rule: { fontSize: 11, color: Colors.textMuted },
  ruleOk: { color: Colors.success },
  consent: { fontSize: 11, lineHeight: 17, color: Colors.textMuted },
  formError: {
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.35)',
    backgroundColor: 'rgba(239, 68, 68, 0.08)',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingBottom: 8,
  },
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, marginTop: 12 },
  footerText: { fontSize: 10, letterSpacing: 1, color: Colors.textMuted },
  linkText: { fontSize: 10, fontWeight: '700', letterSpacing: 1, color: Colors.gold },
});
