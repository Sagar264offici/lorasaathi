import { FieldError } from '@/components/ui/Field';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { AccessField, AccessForm } from '@/components/ui/AccessForm';
import { AppButton } from '@/components/ui/AppButton';
import { supabase } from "@/lib/supabase";
import { signIn, getUser } from "@/data/userStore";

export default function ModeratorLoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<'email' | 'password', string>>>({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    const errors = {
      email: !/^[^\s@]+@[^\s@]+$/.test(email.trim()) ? 'Enter a valid email address.' : undefined,
      password: !password.trim() ? 'Enter your password.' : undefined,
    };
    setFieldErrors(errors);
    setFormError('');
    if (Object.values(errors).some(Boolean)) return;

    setLoading(true);

    // Sign in via Supabase Auth
    const { error } = await signIn({ email: email.trim(), password });
    if (error) {
      setLoading(false);
      setFormError(error);
      try { await supabase.auth.signOut(); } catch {}
      return;
    }

    const user = getUser();
    if (!user || (user.role !== "moderator" && user.role !== "administrator")) {
      setLoading(false);
      setFormError("This account does not have moderator access.");
      try { await supabase.auth.signOut(); } catch {}
      return;
    }

    router.replace("/moderator");
  }

  return (
    <AccessForm title="Moderator sign in" description="Access incident review with your moderator or administrator account.">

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
