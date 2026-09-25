import React from 'react';
import { RefreshControl, type RefreshControlProps } from 'react-native';
import { colors } from '@/design-system';

type AppRefreshControlProps = Omit<
  RefreshControlProps,
  'tintColor' | 'colors'
> & {
  onRefresh: () => void | Promise<void>;
};

/**
 * Shared pull-to-refresh control.
 * Must forward Android cloneElement props (style + children = ScrollView).
 * Dropping children → blank white screen on Android.
 */
export function AppRefreshControl({
  refreshing,
  onRefresh,
  children,
  ...rest
}: AppRefreshControlProps) {
  return (
    <RefreshControl
      {...rest}
      refreshing={refreshing}
      onRefresh={() => {
        void onRefresh();
      }}
      tintColor={colors.primary}
      colors={[colors.primary]}
    >
      {children}
    </RefreshControl>
  );
}
