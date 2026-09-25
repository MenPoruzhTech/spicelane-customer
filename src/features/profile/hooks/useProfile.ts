import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ApiError } from '@/types';
import {
  getUserProfile,
  updateUserProfile,
} from '../services/profileService';
import type { UserProfile } from '../types/profile';

export function useProfile() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'error' | 'success'>(
    'idle',
  );
  const [error, setError] = useState<ApiError | null>(null);

  const refresh = useCallback(async (options?: { silent?: boolean }) => {
    if (!options?.silent) {
      setStatus('loading');
    }
    setError(null);
    const result = await getUserProfile();
    if (!result.success) {
      setStatus('error');
      setError(result.error);
      return;
    }
    setProfile(result.data);
    setStatus('success');
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { profile, status, error, refresh };
}

export function usePersonalInfoForm() {
  const [form, setForm] = useState<UserProfile>({
    fullName: '',
    email: '',
    phoneNumber: '',
    dateOfBirth: '',
    place: '',
  });
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async (options?: { silent?: boolean }) => {
    if (!options?.silent) {
      setIsLoading(true);
    }
    setError(null);
    const result = await getUserProfile();
    if (!options?.silent) {
      setIsLoading(false);
    }
    if (result.success) {
      setForm(result.data);
    } else {
      setError(result.error.message);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const updateField = useCallback(
    <K extends keyof UserProfile>(key: K, value: UserProfile[K]) => {
      setForm(current => ({ ...current, [key]: value }));
      setSaved(false);
      setError(null);
    },
    [],
  );

  const saveChanges = useCallback(async () => {
    setIsSaving(true);
    setError(null);
    const result = await updateUserProfile(form);
    setIsSaving(false);

    if (!result.success) {
      setError(result.error.message);
      return false;
    }

    setForm(result.data);
    setSaved(true);
    return true;
  }, [form]);

  const isValid = useMemo(
    () => form.fullName.trim().length > 0 && form.email.trim().length > 0,
    [form],
  );

  return {
    form,
    isSaving,
    isLoading,
    saved,
    isValid,
    error,
    updateField,
    saveChanges,
    refresh,
  };
}
