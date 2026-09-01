import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppButton } from '@/components/common/AppButton';
import { AppCard } from '@/components/common/AppCard';
import { AppInput } from '@/components/common/AppInput';
import { AppText } from '@/components/common/AppText';
import { AppScreen } from '@/components/common/AppScreen';
import { useAuthSession } from '@/features/auth/context/AuthSessionContext';
import { colors, spacing } from '@/design-system';
import { appConfig } from '@/config';

export function FoundationPlaceholderScreen() {
  const { signOut } = useAuthSession();

  return (
    <AppScreen scrollable>
      <View style={styles.header}>
        <AppText variant="displayMedium" color={colors.primary}>
          {appConfig.appName}
        </AppText>
        <AppText variant="bodyMedium" color={colors.textSecondary}>
          Foundation v{appConfig.version} · {appConfig.environment}
        </AppText>
      </View>

      <AppCard elevated style={styles.card}>
        <AppText variant="headingSmall" color={colors.textPrimary}>
          Design System
        </AppText>
        <AppText
          variant="bodySmall"
          color={colors.textSecondary}
          style={styles.cardText}
        >
          Brand colors: Primary, Secondary, Tertiary, Neutral
        </AppText>

        <View style={styles.colorRow}>
          <View style={[styles.swatch, { backgroundColor: colors.primary }]} />
          <View
            style={[styles.swatch, { backgroundColor: colors.secondary }]}
          />
          <View style={[styles.swatch, { backgroundColor: colors.tertiary }]} />
          <View
            style={[styles.swatch, { backgroundColor: colors.textSecondary }]}
          />
        </View>

        <AppInput label="Search" placeholder="Search" style={styles.input} />

        <View style={styles.buttonRow}>
          <AppButton title="Primary" variant="primary" style={styles.button} />
          <AppButton
            title="Secondary"
            variant="secondary"
            style={styles.button}
          />
        </View>
        <View style={styles.buttonRow}>
          <AppButton
            title="Inverted"
            variant="inverted"
            style={styles.button}
          />
          <AppButton title="Outline" variant="outline" style={styles.button} />
        </View>
      </AppCard>

      <AppButton title="Sign Out" variant="ghost" onPress={signOut} />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  header: {
    marginBottom: spacing.xl,
  },
  card: {
    marginBottom: spacing.xl,
  },
  cardText: {
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
  },
  colorRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  swatch: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  input: {
    marginBottom: spacing.lg,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  button: {
    flex: 1,
  },
});
