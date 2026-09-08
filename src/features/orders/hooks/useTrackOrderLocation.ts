import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  getCurrentCoordinates,
  type Coordinates,
} from '@/services/location/locationService';

/**
 * Strict location ask on Track Order focus. Foreground single fix only.
 * Coords are available for future use; map pin uses delivery address.
 */
export function useTrackOrderLocation() {
  const askedRef = useRef(false);
  const [coords, setCoords] = useState<Coordinates | null>(null);
  const [permissionDenied, setPermissionDenied] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (askedRef.current) {
        return;
      }
      askedRef.current = true;

      void (async () => {
        const result = await getCurrentCoordinates();
        if (result.success) {
          setCoords(result.coords);
          setPermissionDenied(false);
          return;
        }
        setPermissionDenied(
          result.reason === 'permission_denied' ||
            result.reason === 'permission_blocked',
        );
      })();
    }, []),
  );

  return { coords, permissionDenied };
}
