import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  StyleSheet,
  View,
} from 'react-native';
import { AppButton } from '@/components/common/AppButton';
import { AppText } from '@/components/common/AppText';
import { getAppVersion } from '@/features/auth/services/bootstrapService';
import { colors, spacing } from '@/design-system';

type GateState =
  | { kind: 'loading' }
  | { kind: 'ready' }
  | { kind: 'forceUpdate'; storeUrl: string | null };

/**
 * Runs once at app start: force-update gate before main navigators.
 */
export function BootstrapGate({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<GateState>({ kind: 'loading' });

  const check = useCallback(async () => {
    setState({ kind: 'loading' });
    const result = await getAppVersion();
    if (result.success && result.data.forceUpdate) {
      setState({
        kind: 'forceUpdate',
        storeUrl: result.data.storeUrl ?? null,
      });
      return;
    }
    setState({ kind: 'ready' });
  }, []);

  useEffect(() => {
    check();
  }, [check]);

  if (state.kind === 'loading') {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  if (state.kind === 'forceUpdate') {
    return (
      <View style={styles.center}>
        <AppText
          variant="headingLarge"
          color={colors.textPrimary}
          style={styles.centerText}
        >
          Update required
        </AppText>
        <AppText
          variant="bodyMedium"
          color={colors.textSecondary}
          style={[styles.centerText, styles.body]}
        >
          A newer version of SpicyLane is required to continue.
        </AppText>
        {!!state.storeUrl && (
          <AppButton
            title="Update now"
            fullWidth
            onPress={() => {
              Linking.openURL(state.storeUrl!).catch(() => undefined);
            }}
            style={styles.button}
          />
        )}
      </View>
    );
  }

  return <>{children}</>;
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    paddingHorizontal: spacing.xl,
  },
  centerText: {
    textAlign: 'center',
  },
  body: {
    marginTop: spacing.md,
    marginBottom: spacing.xxl,
  },
  button: {
    maxWidth: 320,
  },
});
