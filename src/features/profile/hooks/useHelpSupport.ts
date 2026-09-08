import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert } from 'react-native';
import {
  fetchHelpContacts,
  getHelpFaqs,
  openCallSupport,
  openEmailSupport,
  type HelpContacts,
} from '../services/helpSupportService';

export function useHelpSupport() {
  const [query, setQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [contacts, setContacts] = useState<HelpContacts>({
    supportEmail: null,
    supportPhone: null,
  });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const result = await fetchHelpContacts();
      if (cancelled || !result.success) {
        return;
      }
      setContacts(result.data);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const faqs = useMemo(() => {
    const result = getHelpFaqs(query);
    return result.success ? result.data : [];
  }, [query]);

  const toggleFaq = useCallback((id: string) => {
    setExpandedId(current => (current === id ? null : id));
  }, []);

  const callSupport = useCallback(async () => {
    const result = await openCallSupport(contacts.supportPhone);
    if (!result.success) {
      Alert.alert('Call Support', result.error.message);
    }
  }, [contacts.supportPhone]);

  const contactAdmin = useCallback(async () => {
    const result = await openEmailSupport(contacts.supportEmail);
    if (!result.success) {
      Alert.alert('Contact Admin', result.error.message);
    }
  }, [contacts.supportEmail]);

  const chatSupport = useCallback(() => {
    Alert.alert('Chat Support', 'Live chat will be available soon.');
  }, []);

  return {
    query,
    setQuery,
    faqs,
    expandedId,
    toggleFaq,
    callSupport,
    contactAdmin,
    chatSupport,
    contacts,
  };
}
