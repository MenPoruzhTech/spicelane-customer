import React from 'react';
import { Text, TextProps, TextStyle } from 'react-native';
import { colors, typography, TypographyVariant } from '@/design-system';

interface AppTextProps extends TextProps {
  variant?: TypographyVariant;
  color?: string;
  children: React.ReactNode;
}

export function AppText({
  variant = 'bodyMedium',
  color = colors.textPrimary,
  style,
  children,
  ...props
}: AppTextProps) {
  const textStyle: TextStyle = {
    ...typography[variant],
    color,
  };

  return (
    <Text style={[textStyle, style]} {...props}>
      {children}
    </Text>
  );
}
