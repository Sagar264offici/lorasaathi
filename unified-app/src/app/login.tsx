import { AppPressable as Pressable } from '@/components/ui/AppPressable';
import { FieldError } from '@/components/ui/Field';
import { AppText as Text } from '@/components/ui/AppText';
import { useState, useEffect } from 'react';
import { ActivityIndicator } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { AccessField, AccessForm } from '@/components/ui/AccessForm';
import { AppButton } from '@/components/ui/AppButton';
import { useTheme } from '@/hooks/useTheme';
import { signIn, initAuth, isAuthenticated } from "@/data/userStore";

export default function LoginScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<'email' | 'password', string>>>({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    initAuth().then(() => setInitialized(true));
  }, []);

  useEffect(() => {
    if (initialized && isAuthenticated()) {
      router.replace("/");
    }
  }, [initialized, router]);

  async function handleLogin() {
    const errors = {
      email: !/^[^\s@]+@[^\s@]+$/.test(email.trim()) ? 'Enter a valid email address.' : undefined,
      password: !password.trim() ? 'Enter your password.' : undefined,
    };
    setFieldErrors(errors);
    setFormError('');
    if (Object.values(errors).some(Boolean)) return;

    setLoading(true);
    const { error } = await signIn({ email: email.trim(), password });
    setLoading(false);

    if (error) {
      setFormError(error);
      return;
    }

    router.replace("/");
  }

  if (!initialized) {
    return <AccessForm title="Sign in" description="Checking your account…"><ActivityIndicator color={theme.primary} /></AccessForm>;
  }

  return (
    <AccessForm title="Sign in" description="Sign in to manage reports, account settings, and area alerts." footer={<><Text style={{ color: theme.textSecondary }}>New to PahaadSaathi?</Text><Link href="/signup" asChild><Pressable accessibilityRole="link" style={{ justifyContent: 'center' }}><Text style={{ color: theme.primary, fontWeight: '500' }}>Create an account</Text></Pressable></Link></>}>

      <AccessField label="Email address" value={email} error={fieldErrors.email} onChangeText={(value) => {
        setEmail(value);
        setFieldErrors((errors) => ({ ...errors, email: undefined }));
      }} autoCapitalize="none"
        autoCorrect={false} autoComplete="email" keyboardType="email-address" placeholder="you@example.com" />
      <AccessField label="Password" value={password} error={fieldErrors.password} onChangeText={(value) => {
        setPassword(value);
        setFieldErrors((errors) => ({ ...errors, password: undefined }));
      }} autoComplete="current-password" secureTextEntry />
      {!!formError && <FieldError>{formError}</FieldError>}
      <AppButton label="Sign in" onPress={handleLogin} loading={loading} size="lg" />
    </AccessForm>
  );
}
