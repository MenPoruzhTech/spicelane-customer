import { useCallback, useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys, toApiError, unwrapResult } from '@/services/query';
import {
  getUserProfile,
  updateUserProfile,
} from '../services/profileService';
import type { UserProfile } from '../types/profile';

const EMPTY_PROFILE: UserProfile = {
  fullName: '',
  email: '',
  phoneNumber: '',
  dateOfBirth: '',
  place: '',
};

export function useProfile() {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: queryKeys.profile.me,
    queryFn: async () => unwrapResult(await getUserProfile()),
  });

  const refresh = useCallback(
    async (_options?: { silent?: boolean }) => {
      await queryClient.refetchQueries({ queryKey: queryKeys.profile.me });
    },
    [queryClient],
  );

  return {
    profile: query.data ?? null,
    status: query.isPending
      ? ('loading' as const)
      : query.error
        ? ('error' as const)
        : query.data
          ? ('success' as const)
          : ('idle' as const),
    error: query.error ? toApiError(query.error) : null,
    refresh,
  };
}

export function usePersonalInfoForm() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState<UserProfile>(EMPTY_PROFILE);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const query = useQuery({
    queryKey: queryKeys.profile.me,
    queryFn: async () => unwrapResult(await getUserProfile()),
  });

  useEffect(() => {
    if (query.data) {
      setForm(query.data);
      setError(null);
    } else if (query.error) {
      setError(toApiError(query.error).message);
    }
  }, [query.data, query.error]);

  const saveMutation = useMutation({
    mutationFn: async (payload: UserProfile) =>
      unwrapResult(await updateUserProfile(payload)),
    onSuccess: data => {
      queryClient.setQueryData(queryKeys.profile.me, data);
    },
  });

  const refresh = useCallback(
    async (_options?: { silent?: boolean }) => {
      setError(null);
      try {
        const result = await queryClient.fetchQuery({
          queryKey: queryKeys.profile.me,
          queryFn: async () => unwrapResult(await getUserProfile()),
        });
        setForm(result);
      } catch (err) {
        setError(toApiError(err).message);
      }
    },
    [queryClient],
  );

  const updateField = useCallback(
    <K extends keyof UserProfile>(key: K, value: UserProfile[K]) => {
      setForm(current => ({ ...current, [key]: value }));
      setSaved(false);
      setError(null);
    },
    [],
  );

  const saveChanges = useCallback(async () => {
    setError(null);
    try {
      const data = await saveMutation.mutateAsync(form);
      setForm(data);
      setSaved(true);
      return true;
    } catch (err) {
      setError(toApiError(err).message);
      return false;
    }
  }, [form, saveMutation]);

  const isValid = useMemo(
    () => form.fullName.trim().length > 0 && form.email.trim().length > 0,
    [form],
  );

  return {
    form,
    isSaving: saveMutation.isPending,
    isLoading: query.isPending && !query.data,
    saved,
    isValid,
    error,
    updateField,
    saveChanges,
    refresh,
  };
}
