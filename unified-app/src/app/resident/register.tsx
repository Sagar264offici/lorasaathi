import { FieldError } from '@/components/ui/Field';
import { useState, useCallback } from "react";
import { Alert } from "react-native";
import { useRouter } from "expo-router";
import { registerResident } from "@/data/userStore";
import { AccessField, AccessForm } from '@/components/ui/AccessForm';
import { AppButton } from '@/components/ui/AppButton';

export default function ResidentRegisterScreen() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [area, setArea] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<'name' | 'phone' | 'area', string>>>({});
  const [formError, setFormError] = useState('');
  const [registering, setRegistering] = useState(false);

  const handleRegister = useCallback(() => {
    const errors = {
      name: !name.trim() ? 'Enter your full name.' : undefined,
      phone: !phone.trim() ? 'Enter your phone number.' : undefined,
      area: !area.trim() ? 'Enter the area where you want alerts.' : undefined,
    };
    setFieldErrors(errors);
    setFormError('');
    if (Object.values(errors).some(Boolean)) return;

    setRegistering(true);
    try {
      registerResident({
        name: name.trim(),
        phone: phone.trim(),
        area: area.trim(),
        registeredForAlerts: true,
      });
      Alert.alert("Registered", "You are registered for targeted emergency alerts in your area.");
      router.replace("/");
    } catch {
      setFormError("Could not register. Please try again.");
    } finally {
      setRegistering(false);
    }
  }, [name, phone, area, router]);

  return (
    <AccessForm title="Register for area alerts" description="Link your phone number and the area where you want to receive emergency alerts.">
      <AccessField label="Full name" value={name} error={fieldErrors.name} onChangeText={(value) => {
        setName(value);
        setFieldErrors((errors) => ({ ...errors, name: undefined }));
      }} autoComplete="name" />
      <AccessField label="Phone number" value={phone} error={fieldErrors.phone} onChangeText={(value) => {
        setPhone(value);
        setFieldErrors((errors) => ({ ...errors, phone: undefined }));
      }} autoComplete="tel" keyboardType="phone-pad" />
      <AccessField label="Area or corridor" value={area} error={fieldErrors.area} onChangeText={(value) => {
        setArea(value);
        setFieldErrors((errors) => ({ ...errors, area: undefined }));
      }} placeholder="e.g. NH-07, Rudraprayag" />
      {!!formError && <FieldError>{formError}</FieldError>}
      <AppButton label="Register for alerts" loading={registering} onPress={handleRegister} size="lg" />
    </AccessForm>
  );
}
