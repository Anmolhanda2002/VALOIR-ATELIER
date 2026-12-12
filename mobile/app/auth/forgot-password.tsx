import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Colors } from '../../src/theme/colors';
import { LuxuryButton } from '../../src/components/LuxuryButton';
import { HeaderBar } from '../../src/components/HeaderBar';
import { FieldError } from '../../src/components/StatusViews';
import { useAuthStore } from '../../src/store/authStore';
import { apiError } from '../../src/services/api';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ email?: string }>();
  const requestPasswordReset = useAuthStore((s) => s.requestPasswordReset);
  const [email, setEmail] = useState(typeof params.email === 'string' ? params.email : '');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSend = async () => {
    if (submitting) return;
    const value = email.trim();
    if (!value) return setError('Enter the email address of your account.');
    if (!EMAIL_RE.test(value)) return setError('Enter a valid email address.');
    setError(null);
    setSubmitting(true);
    try {
      const message = await requestPasswordReset(value);
      router.push({ pathname: '/auth/otp', params: { email: value, message } });
    } catch (err) {
      setError(apiError(err, 'Could not send a reset code. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <HeaderBar title="RESET PASSWORD" subtitle="WE'LL EMAIL YOU A CODE" />

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.instruction}>
          Enter the email address you signed up with. If an account exists, we'll send a 6-digit code that is valid
          for 15 minutes.
        </Text>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>EMAIL ADDRESS</Text>
          <TextInput
            style={[styles.input, error && styles.inputError]}
            value={email}
            onChangeText={(t) => {
              setEmail(t);
              if (error) setError(null);
            }}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            textContentType="emailAddress"
            keyboardType="email-address"
            returnKeyType="send"
            onSubmitEditing={handleSend}
            placeholder="you@example.com"
            placeholderTextColor={Colors.textDim}
            accessibilityLabel="Email address"
            editable={!submitting}
          />
          <FieldError message={error} />
        </View>

        <LuxuryButton title="SEND RESET CODE" onPress={handleSend} loading={submitting} variant="primary" size="lg" />
        <LuxuryButton
          title="I ALREADY HAVE A CODE"
          onPress={() => {
            const value = email.trim();
            if (!EMAIL_RE.test(value)) return setError('Enter your email address first.');
            router.push({ pathname: '/auth/otp', params: { email: value } });
          }}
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
  content: { padding: 28, gap: 22 },
  instruction: { fontSize: 13, color: Colors.textSecondary, lineHeight: 20 },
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
});
