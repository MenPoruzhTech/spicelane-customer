import React from 'react';
import { showToast } from '@/services/feedback/feedbackBus';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ScreenTitleHeader } from '@/components/layout/ScreenTitleHeader';
import { AppRefreshControl } from '@/components/feedback/AppRefreshControl';
import { EmptyState } from '@/components/feedback/EmptyState';
import { AppText } from '@/components/common/AppText';
import { useCart } from '@/features/cart/context/CartContext';
import { useMainTabsNavigation } from '@/app/navigation/MainTabsNavigationContext';
import { FavouriteDishCard } from '../components/FavouriteDishCard';
import { useFavourites } from '../hooks/useFavourites';
import type { AppStackParamList } from '@/types';
import { colors, spacing } from '@/design-system';

export function FavouritesScreen() {
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const { openCart } = useMainTabsNavigation();
  const { addItem } = useCart();
  const {
    items,
    isEmpty,
    loading,
    refreshing,
    error,
    refresh,
    removeFavourite,
  } = useFavourites();

  const refreshControl = (
    <AppRefreshControl
      refreshing={refreshing}
      onRefresh={() => {
        void refresh();
      }}
    />
  );

  return (
    <View style={[styles.screen, { paddingTop: insets.top + spacing.sm }]}>
      <View style={styles.header}>
        <ScreenTitleHeader
          title="Favourites"
          onBackPress={() => navigation.goBack()}
        />
      </View>

      {loading && items.length === 0 ? (
        <ActivityIndicator color={colors.primary} style={styles.loader} />
      ) : null}

      {error && items.length === 0 ? (
        <ScrollView
          contentContainerStyle={styles.flexGrow}
          refreshControl={refreshControl}
        >
          <EmptyState title="Couldn’t load favourites" description={error} />
        </ScrollView>
      ) : null}

      {isEmpty && !(error && items.length === 0) ? (
        <ScrollView
          contentContainerStyle={styles.flexGrow}
          refreshControl={refreshControl}
        >
          <EmptyState
            title="No favourites yet"
            description="Save dishes you love and find them here."
          />
        </ScrollView>
      ) : !isEmpty ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
          refreshControl={refreshControl}
        >
          {error ? (
            <AppText variant="bodySmall" color={colors.error}>
              {error}
            </AppText>
          ) : null}
          {items.map(dish => (
            <FavouriteDishCard
              key={dish.menuItemId}
              dish={dish}
              onToggleFavourite={() => {
                void removeFavourite(dish.menuItemId);
              }}
              onPress={() =>
                navigation.navigate('FoodDetail', { dishId: dish.menuItemId })
              }
              onAdd={() => {
                void (async () => {
                  const failureMessage = await addItem({
                    dishId: dish.menuItemId,
                    name: dish.name,
                    description: dish.description,
                    image: dish.image,
                    diet: dish.diet,
                    portionId: 'regular',
                    portionLabel: 'Regular',
                    addonIds: [],
                    addonLabels: [],
                    unitPrice: dish.price,
                    quantity: 1,
                  });
                  if (failureMessage) {
                    showToast({
                      title: 'Cart',
                      message: failureMessage,
                      variant: 'error',
                    });
                    return;
                  }
                  openCart();
                  navigation.navigate('MainTabs');
                })();
              }}
            />
          ))}
        </ScrollView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  loader: {
    marginTop: spacing.xxl,
  },
  flexGrow: {
    flexGrow: 1,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxxl,
    gap: spacing.md,
  },
});
