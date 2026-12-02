import React, { useCallback, useMemo, useState } from 'react';
import { showToast } from '@/services/feedback/feedbackBus';
import {
  Image,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppButton } from '@/components/common/AppButton';
import { AppText } from '@/components/common/AppText';
import { DishPrice } from '@/components/common/DishPrice';
import { QuantityStepper } from '@/components/common/QuantityStepper';
import { AppTopHeader } from '@/components/layout/AppTopHeader';
import { AppIcon } from '@/components/icons';
import { AppRefreshControl } from '@/components/feedback/AppRefreshControl';
import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingState } from '@/components/feedback/LoadingState';
import { usePullToRefresh } from '@/hooks/usePullToRefresh';
import { useMainTabsNavigation } from '@/app/navigation/MainTabsNavigationContext';
import { useCart } from '@/features/cart/context/CartContext';
import { DietaryIndicator } from '@/features/home/components/DietaryIndicator';
import { AnimatedFavouriteButton } from '@/features/favourites/components/AnimatedFavouriteButton';
import { useFavouriteToggle } from '@/features/favourites/hooks/useFavouriteToggle';
import { AddonSelector } from '../components/AddonSelector';
import { PortionSelector } from '../components/PortionSelector';
import { useFoodDetail } from '../hooks/useFoodDetail';
import { appConfig } from '@/config';
import { colors, dimensions, radius, spacing, typography } from '@/design-system';
import { formatCurrency } from '@/utils/formatCurrency';
import type { AppStackParamList } from '@/types';

type Props = NativeStackScreenProps<AppStackParamList, 'FoodDetail'>;

export function FoodDetailModal({ navigation, route }: Props) {
  const { dishId } = route.params;
  const insets = useSafeAreaInsets();
  const { addItem } = useCart();
  const { openCart } = useMainTabsNavigation();
  const { status, data, error, retry, reviews, refresh } = useFoodDetail(dishId);
  const { refreshing, onRefresh } = usePullToRefresh(
    useCallback(() => refresh({ silent: true }), [refresh]),
  );
  const {
    isFavourite,
    updating: favouriteUpdating,
    toggle: toggleFavourite,
  } = useFavouriteToggle(dishId);
  const [selectedPortionId, setSelectedPortionId] = useState<string | null>(
    null,
  );
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [specialInstructions, setSpecialInstructions] = useState('');

  const defaultPortionId =
    data?.portions.find(portion => portion.isDefault)?.id ??
    data?.portions[0]?.id ??
    null;

  const activePortionId = selectedPortionId ?? defaultPortionId;

  const selectedPortion = useMemo(() => {
    if (!data) return null;
    return (
      data.portions.find(item => item.id === activePortionId) ??
      data.portions[0] ??
      null
    );
  }, [data, activePortionId]);

  const activePrice = selectedPortion?.price ?? data?.price ?? 0;
  const activeOfferPrice =
    selectedPortion?.offerPrice ?? (selectedPortion ? undefined : data?.offerPrice);

  const lineTotal = useMemo(() => {
    if (!data || !selectedPortion) {
      return 0;
    }

    const addonsTotal = data.addons
      .filter(addon => selectedAddonIds.includes(addon.id))
      .reduce((total, addon) => total + addon.price, 0);
    const basePrice = selectedPortion.offerPrice ?? selectedPortion.price;

    return (basePrice + addonsTotal) * quantity;
  }, [data, selectedPortion, quantity, selectedAddonIds]);

  const toggleAddon = (addonId: string) => {
    setSelectedAddonIds(current =>
      current.includes(addonId)
        ? current.filter(id => id !== addonId)
        : [...current, addonId],
    );
  };

  const hasServingSizes = data
    ? data.portions.some(
        portion => typeof portion.id === 'string' && !portion.id.endsWith('-regular'),
      )
    : false;

  const isOutOfStock = data?.available === false;

  const handleAddToCart = async () => {
    if (!data || !selectedPortion) {
      return;
    }

    if (data.available === false) {
      showToast({
        title: 'Out of stock',
        message: 'This dish is unavailable right now.',
        variant: 'warning',
      });
      return;
    }

    const selectedAddons = data.addons.filter(addon =>
      selectedAddonIds.includes(addon.id),
    );
    const addonsTotal = selectedAddons.reduce(
      (total, addon) => total + addon.price,
      0,
    );
    const basePrice = selectedPortion.offerPrice ?? selectedPortion.price;

    const failureMessage = await addItem({
      dishId: data.id,
      name: data.name,
      description: data.description,
      image: data.image,
      diet: data.diet,
      portionId: selectedPortion.id,
      portionLabel: selectedPortion.label,
      addonIds: selectedAddons.map(addon => addon.id),
      addonLabels: selectedAddons.map(addon => addon.label),
      specialInstructions: specialInstructions.trim() || undefined,
      unitPrice: basePrice + addonsTotal,
      quantity,
    });

    if (failureMessage) {
      showToast({
        title: 'Cart',
        message: failureMessage,
        variant: 'error',
      });
      return;
    }

    navigation.goBack();
    openCart();
  };

  if (status === 'loading') {
    return <LoadingState message="Loading dish..." />;
  }

  if (status === 'error' || !data) {
    return (
      <ErrorState
        message={error?.message ?? 'Unable to load this dish.'}
        onRetry={retry}
      />
    );
  }

  return (
    <View style={[styles.screen, { paddingTop: insets.top + spacing.sm }]}>
      <View style={styles.fixedHeader}>
        <AppTopHeader
          onBackPress={() => navigation.goBack()}
          backAccessibilityLabel="Close food details"
          showNotification={false}
        />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + spacing.huge + 80 },
        ]}
        refreshControl={
          <AppRefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.heroWrap}>
          <Image
            source={data.image}
            style={styles.heroImage}
            resizeMode="cover"
            accessibilityIgnoresInvertColors
          />
        </View>

        <View style={styles.body}>
          <View style={styles.titleRow}>
            <View style={styles.titleWithDiet}>
              <DietaryIndicator diet={data.diet} />
              <AppText
                variant="headingLarge"
                color={colors.textPrimary}
                style={styles.title}
              >
                {data.name}
              </AppText>
            </View>
            <View style={styles.priceAndFav}>
              <DishPrice
                price={activePrice}
                offerPrice={activeOfferPrice}
                variant="headingMedium"
              />
              <AnimatedFavouriteButton
                isFavourite={isFavourite}
                onToggle={() => {
                  void toggleFavourite();
                }}
                disabled={favouriteUpdating}
              />
            </View>
          </View>

          <View style={styles.metaRow}>
            {isOutOfStock ? (
              <AppText variant="labelMedium" color={colors.error}>
                Out of stock
              </AppText>
            ) : null}
            {data.rating != null ? (
              <View style={styles.ratingRow}>
                <AppIcon
                  name="star"
                  color={colors.primary}
                  size={dimensions.iconSizeSmall}
                />
                <AppText variant="labelMedium" color={colors.textSecondary}>
                  {data.rating.toFixed(1)}
                  {data.ratingCount > 0
                    ? ` (${data.ratingCount} rating${
                        data.ratingCount === 1 ? '' : 's'
                      })`
                    : ''}
                </AppText>
              </View>
            ) : null}
            {data.categories.length > 0 ? (
              <AppText variant="labelMedium" color={colors.textSecondary}>
                {data.categories.join(', ')}
              </AppText>
            ) : null}
          </View>

          <AppText
            variant="bodyMedium"
            color={colors.textSecondary}
            style={styles.description}
          >
            {data.longDescription}
          </AppText>

          {appConfig.featureFlags.ENABLE_REVIEWS && reviews.length > 0 ? (
            <View style={styles.reviewsSection}>
              <AppText variant="headingSmall" color={colors.textPrimary}>
                Reviews
              </AppText>
              {reviews.slice(0, 5).map(review => {
                const name = [review.customer?.firstName, review.customer?.lastName]
                  .filter(Boolean)
                  .join(' ')
                  .trim();
                return (
                  <View key={review.id} style={styles.reviewItem}>
                    <AppText variant="labelMedium" color={colors.textPrimary}>
                      {name || 'Customer'}
                      {typeof review.foodRating === 'number'
                        ? ` · ${review.foodRating}/5`
                        : ''}
                    </AppText>
                    {review.comment ? (
                      <AppText variant="bodySmall" color={colors.textSecondary}>
                        {review.comment}
                      </AppText>
                    ) : null}
                  </View>
                );
              })}
            </View>
          ) : null}

          {hasServingSizes ? (
            <PortionSelector
              portions={data.portions}
              selectedPortionId={activePortionId ?? data.portions[0].id}
              onSelect={setSelectedPortionId}
            />
          ) : null}

          {data.addons.length > 0 ? (
            <AddonSelector
              addons={data.addons}
              selectedAddonIds={selectedAddonIds}
              onToggle={toggleAddon}
            />
          ) : null}

          <View style={styles.instructionsSection}>
            <AppText variant="headingSmall" color={colors.textPrimary}>
              Special Instructions
            </AppText>
            <TextInput
              value={specialInstructions}
              onChangeText={setSpecialInstructions}
              placeholder="E.g. No onions, please..."
              placeholderTextColor={colors.textTertiary}
              multiline
              style={styles.instructionsInput}
            />
          </View>
        </View>
      </ScrollView>

      <View
        style={[
          styles.footer,
          { paddingBottom: Math.max(insets.bottom, spacing.md) },
        ]}
      >
        <QuantityStepper
          value={quantity}
          onDecrease={() => setQuantity(current => Math.max(1, current - 1))}
          onIncrease={() => setQuantity(current => current + 1)}
        />
        <AppButton
          title={
            isOutOfStock
              ? 'Out of stock'
              : `Add to Cart • ${formatCurrency(lineTotal)}`
          }
          disabled={isOutOfStock}
          onPress={() => {
            void handleAddToCart();
          }}
          style={styles.addButton}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  fixedHeader: {
    paddingHorizontal: spacing.lg,
    zIndex: 3,
  },
  content: {
    flexGrow: 1,
    paddingTop: spacing.md,
  },
  heroWrap: {
    height: 240,
    marginHorizontal: spacing.lg,
    borderRadius: radius.xl,
    overflow: 'hidden',
    backgroundColor: colors.surfaceMuted,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  body: {
    padding: spacing.lg,
    gap: spacing.xxl,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  titleWithDiet: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  title: {
    flex: 1,
  },
  priceAndFav: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexShrink: 0,
  },
  metaRow: {
    gap: spacing.xs,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  description: {
    lineHeight: 22,
  },
  reviewsSection: {
    gap: spacing.sm,
  },
  reviewItem: {
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.divider,
  },
  instructionsSection: {
    gap: spacing.sm,
  },
  instructionsInput: {
    ...typography.bodyMedium,
    minHeight: 96,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    color: colors.textPrimary,
    backgroundColor: colors.surface,
    textAlignVertical: 'top',
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  addButton: {
    flex: 1,
  },
});
