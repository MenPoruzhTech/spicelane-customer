import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppTopHeader } from '@/components/layout/AppTopHeader';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingState } from '@/components/feedback/LoadingState';
import { useDeliveryAddressSelection } from '@/features/addresses/context/DeliveryAddressContext';
import { useSavedAddresses } from '@/features/addresses/hooks/useSavedAddresses';
import { SearchFieldWithDropdown } from '@/features/search/components/SearchFieldWithDropdown';
import type { DishSummary } from '@/features/catalog/types/dish';
import { colors, spacing } from '@/design-system';
import type { AppStackParamList } from '@/types';
import { CategoryList } from '../components/CategoryList';
import { FoodSection } from '../components/FoodSection';
import { HomeHeader } from '../components/HomeHeader';
import { OfferBanner } from '../components/OfferBanner';
import { RecommendedFoodCard } from '../components/RecommendedFoodCard';
import { BestSellerCard } from '../components/BestSellerCard';
import { useHomeFeed } from '../hooks/useHomeFeed';
import type { DeliveryLocation, HomeDish } from '../types/home';

export function HomeScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const insets = useSafeAreaInsets();
  const { status, data, error, retry } = useHomeFeed();
  const { selectedAddressId, setSelectedAddressId } =
    useDeliveryAddressSelection();
  const { addresses, refresh: refreshAddresses } = useSavedAddresses();
  const [query, setQuery] = useState('');

  useFocusEffect(
    useCallback(() => {
      setQuery('');
      void refreshAddresses({ silent: true });
    }, [refreshAddresses]),
  );

  const selectedAddress = useMemo(() => {
    if (addresses.length === 0) {
      return null;
    }
    return (
      addresses.find(address => address.id === selectedAddressId) ??
      addresses.find(address => address.isDefault) ??
      addresses[0]
    );
  }, [addresses, selectedAddressId]);

  useEffect(() => {
    if (!selectedAddress) {
      return;
    }
    if (selectedAddress.id !== selectedAddressId) {
      setSelectedAddressId(selectedAddress.id);
    }
  }, [selectedAddress, selectedAddressId, setSelectedAddressId]);

  const location = useMemo((): DeliveryLocation => {
    if (!selectedAddress) {
      return {
        label: 'Add address',
        address: 'Tap to choose delivery location',
      };
    }
    return {
      label: selectedAddress.label,
      address: selectedAddress.addressLine,
    };
  }, [selectedAddress]);


  const openFoodDetail = useCallback(
    (dish: Pick<DishSummary, 'id'>) => {
      setQuery('');
      navigation.navigate('FoodDetail', { dishId: dish.id });
    },
    [navigation],
  );

  const handleSearchSubmit = useCallback(() => {
    const trimmedQuery = query.trim();
    if (!trimmedQuery) {
      return;
    }

    setQuery('');
    navigation.navigate('SearchResults', { query: trimmedQuery });
  }, [navigation, query]);

  const handleDishPress = useCallback(
    (dish: HomeDish) => {
      openFoodDetail(dish);
    },
    [openFoodDetail],
  );

  if (status === 'loading') {
    return <LoadingState message="Loading dishes..." />;
  }

  if (status === 'error') {
    return (
      <ErrorState
        message={error.message}
        onRetry={retry}
      />
    );
  }

  if (status === 'empty') {
    return (
      <EmptyState
        title="No dishes yet"
        description="This restaurant has no available dishes right now. Pull to retry later."
      />
    );
  }

  return (
    <View
      style={[
        styles.screen,
        { paddingTop: insets.top + spacing.sm },
      ]}
    >
      <View style={styles.top}>
        <AppTopHeader />
        <HomeHeader
          location={location}
          onLocationPress={() =>
            navigation.navigate('SavedAddresses', { selectMode: true })
          }
        />
        <View style={styles.search}>
          <SearchFieldWithDropdown
            value={query}
            onChangeText={setQuery}
            onSubmit={handleSearchSubmit}
            onSelectDish={openFoodDetail}
          />
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <OfferBanner offer={data.offer} />

        <View style={styles.section}>
          <CategoryList title="Cuisines" categories={data.cuisines} />
        </View>

        <View style={styles.section}>
          <FoodSection 
          title="Popular Near You"
          //  actionLabel="See all"
           >
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.popularRow}
            >
              {data.popularDishes.map(dish => (
                <RecommendedFoodCard
                  key={dish.id}
                  dish={dish}
                  onPress={handleDishPress}
                  onAddPress={handleDishPress}
                />
              ))}
            </ScrollView>
          </FoodSection>
        </View>

        <View style={styles.section}>
          <FoodSection title="Best Sellers">
            <View style={styles.bestSellerList}>
              {data.bestSellers.map(dish => (
                <BestSellerCard
                  key={dish.id}
                  dish={dish}
                  onPress={handleDishPress}
                  onAddPress={handleDishPress}
                />
              ))}
            </View>
          </FoodSection>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  top: {
    paddingHorizontal: spacing.lg,
    zIndex: 10,
  },
  search: {
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.huge,
    gap: spacing.xxl,
  },
  section: {
    gap: spacing.sm,
  },
  popularRow: {
    paddingTop: spacing.md,
    paddingRight: spacing.lg,
    gap: spacing.md,
  },
  bestSellerList: {
    paddingTop: spacing.md,
    gap: spacing.md,
  },
});
