import React from 'react';
import { StyleSheet, type StyleProp, type TextStyle } from 'react-native';
import { AppText } from '@/components/common/AppText';
import { appConfig } from '@/config/appConfig';
import { colors } from '@/design-system';

interface AppVersionTextProps {
  style?: StyleProp<TextStyle>;
  /** When true, appends environment in non-production builds. */
  showEnvironment?: boolean;
}

export function AppVersionText({
  style,
  showEnvironment = false,
}: AppVersionTextProps) {
  const envSuffix =
    showEnvironment && appConfig.environment !== 'production'
      ? ` · ${appConfig.environment}`
      : '';

  return (
    <AppText
      variant="caption"
      color={colors.textTertiary}
      style={[styles.text, style]}
      accessibilityLabel={`App version ${appConfig.version}`}
    >
      Version {appConfig.version}
      {envSuffix}
    </AppText>
  );
}

const styles = StyleSheet.create({
  text: {
    textAlign: 'center',
  },
});
