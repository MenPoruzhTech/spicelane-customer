import React from 'react';
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ScreenTitleHeader } from '@/components/layout/ScreenTitleHeader';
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
        <EmptyState title="Couldn’t load favourites" description={error} />
      ) : null}

      {isEmpty ? (
        <EmptyState
          title="No favourites yet"
          description="Save dishes you love and find them here."
        />
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                void refresh();
              }}
              tintColor={colors.primary}
            />
          }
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
                    Alert.alert('Cart', failureMessage);
                    return;
                  }
                  openCart();
                  navigation.navigate('MainTabs');
                })();
              }}
            />
          ))}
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
  header: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  loader: {
    marginTop: spacing.xxl,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxxl,
    gap: spacing.md,
  },
});
