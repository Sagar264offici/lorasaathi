import { FieldError } from '@/components/ui/Field';
import { AppPressable as Pressable } from '@/components/ui/AppPressable';
import { AppText as Text } from '@/components/ui/AppText';
import { useState } from 'react';
import { Alert, View } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { AccessField, AccessForm } from '@/components/ui/AccessForm';
import { AppButton } from '@/components/ui/AppButton';
import { useTheme } from '@/hooks/useTheme';
import { signUp, type UserRole } from "@/data/userStore";
const ROLE_OPTIONS: { value: UserRole; label: string }[] = [
  { value: "resident", label: "Resident — receive area alerts" },
  { value: "moderator", label: "Moderator — report & review incidents" },
];


export default function SignupScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<UserRole>("resident");
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<'name' | 'email' | 'password' | 'confirmPassword', string>>>({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleSignup() {
    const errors = {
      name: !name.trim() ? 'Enter your full name.' : undefined,
      email: !/^[^\s@]+@[^\s@]+$/.test(email.trim()) ? 'Enter a valid email address.' : undefined,
      password: !password.trim() ? 'Enter your password.' : undefined,
      confirmPassword: !confirmPassword.trim() ? 'Enter your password again.' : password !== confirmPassword ? 'Passwords do not match.' : undefined,
    };
    setFieldErrors(errors);
    setFormError('');
    if (Object.values(errors).some(Boolean)) return;

    setLoading(true);
    signUp({ email: email.trim(), password, name: name.trim(), role }).then(({ error }) => {
      setLoading(false);
      if (error) {
        setFormError(error);
        return;
      }
      Alert.alert("Account Created", `Welcome to PahaadSaathi, ${name.trim()}.`);
      router.replace("/");
    });
  }

  return (
    <AccessForm title="Create an account" description="Set up your profile to receive alerts or work with incident reports." footer={<><Text style={{ color: theme.textSecondary }}>Already have an account?</Text><Link href="/login" asChild><Pressable accessibilityRole="link" style={{ justifyContent: 'center' }}><Text style={{ color: theme.primary, fontWeight: '500' }}>Sign in</Text></Pressable></Link></>}>
      <AccessField label="Full name" value={name} error={fieldErrors.name} onChangeText={(value) => {
        setName(value);
        setFieldErrors((errors) => ({ ...errors, name: undefined }));
      }} autoComplete="name" />
      <AccessField label="Email address" value={email} error={fieldErrors.email} onChangeText={(value) => {
        setEmail(value);
        setFieldErrors((errors) => ({ ...errors, email: undefined }));
      }} autoCapitalize="none"
        autoCorrect={false} autoComplete="email" keyboardType="email-address" placeholder="you@example.com" />
      <AccessField label="Password" value={password} error={fieldErrors.password} onChangeText={(value) => {
        setPassword(value);
        setFieldErrors((errors) => ({ ...errors, password: undefined }));
      }} autoComplete="new-password" secureTextEntry />
      <AccessField label="Confirm password" value={confirmPassword} error={fieldErrors.confirmPassword} onChangeText={(value) => {
        setConfirmPassword(value);
        setFieldErrors((errors) => ({ ...errors, confirmPassword: undefined }));
      }} secureTextEntry />
      <View style={{ gap: 6 }}>
        <Text style={{ color: theme.textPrimary, fontWeight: '700', fontSize: 13 }}>Account type</Text>
        {ROLE_OPTIONS.map(({ value, label }) => (
          <Pressable key={value} accessibilityRole="radio" accessibilityState={{ checked: role === value }}
            onPress={() => setRole(value)}
            style={{ padding: 12, borderWidth: 1, borderRadius: 7, minHeight: 46, justifyContent: 'center',
              borderColor: role === value ? theme.primary : theme.inputBorder,
              backgroundColor: role === value ? theme.primaryLight : theme.surface }}>
            <Text style={{ color: theme.textPrimary, fontSize: 13, fontWeight: role === value ? '700' : '500' }}>{label}</Text>
          </Pressable>
        ))}
      </View>
      {!!formError && <FieldError>{formError}</FieldError>}
      <AppButton label="Create account" onPress={handleSignup} loading={loading} size="lg" />
    </AccessForm>
  );
}
