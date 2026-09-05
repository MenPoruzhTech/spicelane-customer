import { useCallback, useMemo, useState } from 'react';
import { Alert } from 'react-native';
import {
  getHelpFaqs,
  openCallSupport,
} from '../services/helpSupportService';

export function useHelpSupport() {
  const [query, setQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const faqs = useMemo(() => {
    const result = getHelpFaqs(query);
    return result.success ? result.data : [];
  }, [query]);

  const toggleFaq = useCallback((id: string) => {
    setExpandedId(current => (current === id ? null : id));
  }, []);

  const callSupport = useCallback(async () => {
    const result = await openCallSupport();
    if (!result.success) {
      Alert.alert('Call Support', result.error.message);
    }
  }, []);

  const contactAdmin = useCallback(() => {
    Alert.alert(
      'Contact Admin',
      'An admin will reach out to you shortly about your issue.',
    );
  }, []);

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
  };
}
