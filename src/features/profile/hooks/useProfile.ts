import { useCallback, useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys, toApiError, unwrapResult } from '@/services/query';
import {
  getUserProfile,
  updateUserProfile,
} from '../services/profileService';
import {
  pickProfileImage,
  uploadCustomerProfileImage,
} from '../services/profileImageService';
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
  const [dirty, setDirty] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  const query = useQuery({
    queryKey: queryKeys.profile.me,
    queryFn: async () => unwrapResult(await getUserProfile()),
  });

  // Hydrate once from server; never clobber in-progress edits on background refetch.
  useEffect(() => {
    if (query.data && !dirty) {
      setForm(query.data);
      setError(null);
    } else if (query.error && !dirty) {
      setError(toApiError(query.error).message);
    }
  }, [query.data, query.error, dirty]);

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
      setDirty(false);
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
      setDirty(true);
      setSaved(false);
      setError(null);
    },
    [],
  );

  /** null = success; string = user-facing error */
  const saveChanges = useCallback(async (): Promise<string | null> => {
    setError(null);
    try {
      const data = await saveMutation.mutateAsync(form);
      setForm(data);
      setDirty(false);
      setSaved(true);
      return null;
    } catch (err) {
      const message = toApiError(err).message;
      setError(message);
      return message;
    }
  }, [form, saveMutation]);

  const uploadAvatar = useCallback(async (): Promise<{
    cancelled?: boolean;
    error?: string;
  }> => {
    const file = await pickProfileImage();
    if (!file) {
      return { cancelled: true };
    }
    setIsUploadingAvatar(true);
    setError(null);
    const result = await uploadCustomerProfileImage(file);
    setIsUploadingAvatar(false);
    if (!result.success) {
      setError(result.error.message);
      return { error: result.error.message };
    }
    queryClient.setQueryData(queryKeys.profile.me, result.data);
    setForm(current => ({
      ...current,
      avatarUri: result.data.avatarUri,
    }));
    return {};
  }, [queryClient]);

  const isValid = useMemo(
    () => form.fullName.trim().length > 0 && form.email.trim().length > 0,
    [form],
  );

  return {
    form,
    isSaving: saveMutation.isPending,
    isUploadingAvatar,
    isLoading: query.isPending && !query.data,
    saved,
    isValid,
    error,
    updateField,
    saveChanges,
    uploadAvatar,
    refresh,
  };
}
