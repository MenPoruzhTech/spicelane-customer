import { useMemo } from 'react';
import { getOrdersOverview } from '../services/orderHistoryService';

export function useOrdersOverview() {
  const overview = useMemo(() => {
    const result = getOrdersOverview();
    return result.success ? result.data : null;
  }, []);

  return { overview };
}
