import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { AppIcon } from '@/components/icons';
import { AppText } from '@/components/common/AppText';
import { colors, radius, shadows, spacing } from '@/design-system';
import type { OrderStatusStep } from '../types/orderTracking';

interface OrderStatusTimelineProps {
  steps: OrderStatusStep[];
}

function PulsingCurrentDot() {
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => {
      loop.stop();
    };
  }, [pulse]);

  const haloScale = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.75],
  });

  const haloOpacity = pulse.interpolate({
    inputRange: [0, 0.7, 1],
    outputRange: [0.55, 0.15, 0],
  });

  return (
    <View style={styles.currentDotWrap}>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.pulseHalo,
          {
            transform: [{ scale: haloScale }],
            opacity: haloOpacity,
          },
        ]}
      />
      <View style={styles.dotCurrentRing}>
        <View style={styles.dotCurrentCore} />
      </View>
    </View>
  );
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
          const isCurrent = step.current && !isCancelled;
          const isUpcoming = !step.completed && !step.current && !isCancelled;

          const titleColor = isCancelled
            ? colors.error
            : isCurrent
              ? colors.primary
              : isUpcoming
                ? colors.textTertiary
                : colors.textPrimary;

          const descColor = isUpcoming
            ? colors.textTertiary
            : colors.textSecondary;

          return (
            <View key={`${step.id}-${index}`} style={styles.stepRow}>
              <View style={styles.rail}>
                {isCurrent ? (
                  <PulsingCurrentDot />
                ) : (
                  <View
                    style={[
                      styles.dot,
                      step.completed && styles.dotCompleted,
                      isCancelled && styles.dotCancelled,
                    ]}
                  >
                    {step.completed ? (
                      <AppIcon
                        name="check"
                        color={colors.textOnSecondary}
                        size={13}
                      />
                    ) : isCancelled ? (
                      <AppIcon
                        name="close"
                        color={colors.textOnPrimary}
                        size={12}
                      />
                    ) : (
                      <View style={styles.dotUpcomingCore} />
                    )}
                  </View>
                )}
                {!isLast ? (
                  <View
                    style={[
                      styles.connector,
                      step.completed && styles.connectorCompleted,
                    ]}
                  />
                ) : null}
              </View>

              <View style={[styles.stepCopy, isLast && styles.stepCopyLast]}>
                <View style={styles.stepHeader}>
                  <AppText variant="labelLarge" color={titleColor}>
                    {step.title}
                  </AppText>
                  {step.time ? (
                    <AppText variant="labelMedium" color={colors.textSecondary}>
                      {step.time}
                    </AppText>
                  ) : null}
                </View>
                <AppText variant="bodySmall" color={descColor}>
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
    gap: spacing.xs,
  },
  stepRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  rail: {
    width: 28,
    alignItems: 'center',
  },
  dot: {
    width: 22,
    height: 22,
    borderRadius: radius.round,
    borderWidth: 2,
    borderColor: colors.disabled,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotUpcomingCore: {
    width: 6,
    height: 6,
    borderRadius: radius.round,
    backgroundColor: colors.disabled,
  },
  dotCompleted: {
    backgroundColor: colors.secondary,
    borderColor: colors.secondary,
  },
  currentDotWrap: {
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulseHalo: {
    position: 'absolute',
    width: 22,
    height: 22,
    borderRadius: radius.round,
    backgroundColor: colors.primaryGradientSoft,
  },
  dotCurrentRing: {
    width: 22,
    height: 22,
    borderRadius: radius.round,
    borderWidth: 2.5,
    borderColor: colors.primary,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotCurrentCore: {
    width: 10,
    height: 10,
    borderRadius: radius.round,
    backgroundColor: colors.primary,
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
    borderRadius: radius.round,
  },
  connectorCompleted: {
    backgroundColor: colors.secondary,
  },
  stepCopy: {
    flex: 1,
    paddingBottom: spacing.md,
    gap: spacing.xs,
  },
  stepCopyLast: {
    paddingBottom: 0,
  },
  stepHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.md,
  },
});
