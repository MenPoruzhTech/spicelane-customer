import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ScreenTitleHeader } from '@/components/layout/ScreenTitleHeader';
import { EmptyState } from '@/components/feedback/EmptyState';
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
  const { items, isEmpty, removeFavourite } = useFavourites();

  return (
    <View style={[styles.screen, { paddingTop: insets.top + spacing.sm }]}>
      <View style={styles.header}>
        <ScreenTitleHeader
          title="Favourites"
          onBackPress={() => navigation.goBack()}
        />
      </View>

      {isEmpty ? (
        <EmptyState
          title="No favourites yet"
          description="Save dishes you love and find them here."
        />
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >
          {items.map(dish => (
            <FavouriteDishCard
              key={dish.id}
              dish={dish}
              onToggleFavourite={() => removeFavourite(dish.id)}
              onAdd={() => {
                void (async () => {
                  const ok = await addItem({
                    dishId: dish.id,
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
                  if (!ok) {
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
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxxl,
    gap: spacing.md,
  },
});
