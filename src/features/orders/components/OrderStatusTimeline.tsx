import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppIcon } from '@/components/icons';
import { AppText } from '@/components/common/AppText';
import { colors, radius, shadows, spacing } from '@/design-system';
import type { OrderStatusStep } from '../types/orderTracking';

interface OrderStatusTimelineProps {
  steps: OrderStatusStep[];
}

export function OrderStatusTimeline({ steps }: OrderStatusTimelineProps) {
  return (
    <View style={[styles.card, shadows.small]}>
      <AppText variant="headingSmall" color={colors.textPrimary}>
        Order Status
      </AppText>

      <View style={styles.timeline}>
        {steps.map((step, index) => {
          const isLast = index === steps.length - 1;
          const isCancelled = step.id === 'cancelled';
          const titleColor = isCancelled
            ? colors.error
            : step.current
              ? colors.primary
              : colors.textPrimary;

          return (
            <View key={`${step.id}-${index}`} style={styles.stepRow}>
              <View style={styles.rail}>
                <View
                  style={[
                    styles.dot,
                    step.completed && styles.dotCompleted,
                    step.current && !isCancelled && styles.dotCurrent,
                    isCancelled && styles.dotCancelled,
                  ]}
                >
                  {step.completed ? (
                    <AppIcon name="check" color={colors.textOnSecondary} size={14} />
                  ) : isCancelled ? (
                    <AppIcon name="close" color={colors.textOnPrimary} size={12} />
                  ) : null}
                </View>
                {!isLast ? (
                  <View
                    style={[
                      styles.connector,
                      step.completed && styles.connectorCompleted,
                    ]}
                  />
                ) : null}
              </View>

              <View style={styles.stepCopy}>
                <View style={styles.stepHeader}>
                  <AppText variant="labelLarge" color={titleColor}>
                    {step.title}
                  </AppText>
                  <AppText variant="labelMedium" color={colors.textSecondary}>
                    {step.time}
                  </AppText>
                </View>
                <AppText variant="bodySmall" color={colors.textSecondary}>
                  {step.description}
                </AppText>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.lg,
  },
  timeline: {
    gap: spacing.sm,
  },
  stepRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  rail: {
    width: 24,
    alignItems: 'center',
  },
  dot: {
    width: 22,
    height: 22,
    borderRadius: radius.round,
    borderWidth: 2,
    borderColor: colors.primary,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotCompleted: {
    backgroundColor: colors.secondary,
    borderColor: colors.secondary,
  },
  dotCurrent: {
    borderWidth: 3,
  },
  dotCancelled: {
    backgroundColor: colors.error,
    borderColor: colors.error,
  },
  connector: {
    width: 2,
    flex: 1,
    minHeight: 28,
    marginVertical: 4,
    backgroundColor: colors.border,
  },
  connectorCompleted: {
    backgroundColor: colors.secondary,
  },
  stepCopy: {
    flex: 1,
    paddingBottom: spacing.md,
    gap: spacing.xs,
  },
  stepHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
});
