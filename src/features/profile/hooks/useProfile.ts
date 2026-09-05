import { useCallback, useMemo, useState } from 'react';
import {
  getUserProfile,
  updateUserProfile,
} from '../services/profileService';
import type { UserProfile } from '../types/profile';

export function useProfile() {
  const initial = getUserProfile();
  const [profile, setProfile] = useState<UserProfile | null>(
    initial.success ? initial.data : null,
  );

  const refresh = useCallback(() => {
    const result = getUserProfile();
    if (result.success) {
      setProfile(result.data);
    }
  }, []);

  return { profile, refresh };
}

export function usePersonalInfoForm() {
  const initial = getUserProfile();
  const [form, setForm] = useState<UserProfile>(
    initial.success ? initial.data : {
      fullName: '',
      email: '',
      phoneNumber: '',
      dateOfBirth: '',
      place: '',
    },
  );
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const updateField = useCallback(
    <K extends keyof UserProfile>(key: K, value: UserProfile[K]) => {
      setForm(current => ({ ...current, [key]: value }));
      setSaved(false);
    },
    [],
  );

  const saveChanges = useCallback(() => {
    setIsSaving(true);
    const result = updateUserProfile(form);
    setIsSaving(false);

    if (result.success) {
      setForm(result.data);
      setSaved(true);
      return true;
    }

    return false;
  }, [form]);

  const isValid = useMemo(
    () =>
      form.fullName.trim().length > 0 &&
      form.email.trim().length > 0 &&
      form.phoneNumber.trim().length > 0,
    [form],
  );

  return {
    form,
    isSaving,
    saved,
    isValid,
    updateField,
    saveChanges,
  };
}
