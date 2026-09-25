import React, { useCallback } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ScreenTitleHeader } from '@/components/layout/ScreenTitleHeader';
import { AppIcon } from '@/components/icons';
import { AppText } from '@/components/common/AppText';
import { AppRefreshControl } from '@/components/feedback/AppRefreshControl';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingState } from '@/components/feedback/LoadingState';
import { usePullToRefresh } from '@/hooks/usePullToRefresh';
import { OfferCard } from '../components/OfferCard';
import { useOffers } from '../hooks/useOffers';
import type { AppStackParamList } from '@/types';
import {
  colors,
  dimensions,
  radius,
  shadows,
  spacing,
  typography,
} from '@/design-system';

export function OffersScreen() {
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const {
    promoCode,
    setPromoCode,
    offers,
    status,
    error,
    refresh,
    retry,
    applyCode,
    copyCode,
  } = useOffers();
  const { refreshing, onRefresh } = usePullToRefresh(
    useCallback(() => refresh({ silent: true }), [refresh]),
  );

  return (
    <View style={[styles.screen, { paddingTop: insets.top + spacing.sm }]}>
      <View style={styles.header}>
        <ScreenTitleHeader
          title="Offers & Promotions"
          onBackPress={() => navigation.goBack()}
        />
      </View>

      {status === 'loading' && offers.length === 0 ? (
        <LoadingState message="Loading offers..." />
      ) : status === 'error' && offers.length === 0 ? (
        <ScrollView
          contentContainerStyle={styles.flexGrow}
          refreshControl={
            <AppRefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          <ErrorState
            message={error?.message ?? 'Unable to load offers.'}
            onRetry={retry}
          />
        </ScrollView>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <AppRefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          <View style={[styles.promoCard, shadows.small]}>
            <AppIcon name="tag" color={colors.textTertiary} size={20} />
            <TextInput
              value={promoCode}
              onChangeText={setPromoCode}
              placeholder="Enter promo code"
              placeholderTextColor={colors.textTertiary}
              autoCapitalize="characters"
              style={styles.promoInput}
            />
            <Pressable accessibilityRole="button" onPress={applyCode}>
              <AppText variant="labelLarge" color={colors.primary}>
                Apply
              </AppText>
            </Pressable>
          </View>

          <AppText variant="headingSmall" color={colors.textPrimary}>
            Available Offers
          </AppText>

          {status === 'empty' || offers.length === 0 ? (
            <EmptyState
              title="No offers right now"
              description="Check back soon for new promotions."
            />
          ) : (
            offers.map(offer => (
              <OfferCard
                key={offer.id}
                offer={offer}
                onCopy={() => copyCode(offer.code)}
              />
            ))
          )}

          <View style={styles.comingSoon}>
            <View style={styles.comingSoonIcon}>
              <AppIcon name="tag" color={colors.textTertiary} size={28} />
            </View>
            <AppText variant="bodyMedium" color={colors.textSecondary}>
              More exciting offers coming soon.
            </AppText>
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flexGrow: {
    flexGrow: 1,
  },
  header: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxxl,
    gap: spacing.lg,
  },
  promoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    paddingHorizontal: spacing.lg,
    minHeight: dimensions.inputHeight + spacing.sm,
  },
  promoInput: {
    ...typography.bodyMedium,
    flex: 1,
    color: colors.textPrimary,
    paddingVertical: spacing.md,
  },
  comingSoon: {
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.xxl,
  },
  comingSoonIcon: {
    width: 64,
    height: 64,
    borderRadius: radius.round,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
