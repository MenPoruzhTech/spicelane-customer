import { useCallback, useEffect, useMemo, useState } from 'react';
import { showToast } from '@/services/feedback/feedbackBus';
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

  const refresh = useCallback(async () => {
    const result = await fetchHelpContacts();
    if (!result.success) {
      return;
    }
    setContacts(result.data);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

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
      showToast({
        title: 'Call Support',
        message: result.error.message,
        variant: 'error',
      });
    }
  }, [contacts.supportPhone]);

  const contactAdmin = useCallback(async () => {
    const result = await openEmailSupport(contacts.supportEmail);
    if (!result.success) {
      showToast({
        title: 'Contact Admin',
        message: result.error.message,
        variant: 'error',
      });
    }
  }, [contacts.supportEmail]);

  const chatSupport = useCallback(() => {
    showToast({
      title: 'Chat Support',
      message: 'Live chat will be available soon.',
      variant: 'info',
    });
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
    refresh,
  };
}
