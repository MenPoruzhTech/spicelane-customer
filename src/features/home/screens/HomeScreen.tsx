import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppTopHeader } from '@/components/layout/AppTopHeader';
import { AppRefreshControl } from '@/components/feedback/AppRefreshControl';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingState } from '@/components/feedback/LoadingState';
import { useHomeDeliveryLocation } from '@/features/addresses/hooks/useHomeDeliveryLocation';
import { SearchFieldWithDropdown } from '@/features/search/components/SearchFieldWithDropdown';
import type { DishSummary } from '@/features/catalog/types/dish';
import { usePullToRefresh } from '@/hooks/usePullToRefresh';
import { useStaleRefreshWhenActive } from '@/hooks/useStaleRefreshWhenActive';
import { useMainTabsNavigation } from '@/app/navigation/MainTabsNavigationContext';
import { colors, spacing } from '@/design-system';
import type { AppStackParamList } from '@/types';
import { ActiveOrderFab } from '../components/ActiveOrderFab';
import { CategoryList } from '../components/CategoryList';
import { FoodSection } from '../components/FoodSection';
import { HomeHeader } from '../components/HomeHeader';
import { OfferBannerCarousel } from '../components/OfferBannerCarousel';
import { RecommendedFoodCard } from '../components/RecommendedFoodCard';
import { BestSellerCard } from '../components/BestSellerCard';
import { HomeUnserviceableState } from '../components/HomeUnserviceableState';
import { useHomeFeed } from '../hooks/useHomeFeed';
import { useHomeServiceability } from '../hooks/useHomeServiceability';
import type { CuisineCategory, HomeDish } from '../types/home';

export function HomeScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const insets = useSafeAreaInsets();
  const { activeTab } = useMainTabsNavigation();
  const { status, data, error, refresh, retry } = useHomeFeed();
  const {
    location,
    selectedAddress,
    preferLocalCurrent,
    coordinates,
    refreshHomeLocation,
  } = useHomeDeliveryLocation();
  const {
    isServiceable,
    distanceKm,
    maxDeliveryDistanceKm,
    message: unserviceableMessage,
    recheck: recheckServiceability,
  } = useHomeServiceability({
    coordinates,
    // Current GPS uses lat/lng only — don't send a stale saved addressId.
    addressId: preferLocalCurrent ? undefined : selectedAddress?.id,
    restaurant: data?.restaurant,
  });
  const [query, setQuery] = useState('');
  const { refreshing, onRefresh } = usePullToRefresh(
    useCallback(async () => {
      await Promise.all([
        refresh({ silent: true }),
        refreshHomeLocation(),
        recheckServiceability(),
      ]);
    }, [refresh, refreshHomeLocation, recheckServiceability]),
  );

  useStaleRefreshWhenActive(activeTab === 'Home', refresh);

  useFocusEffect(
    useCallback(() => {
      setQuery('');
    }, []),
  );

  useEffect(() => {
    if (!__DEV__) {
      return;
    }

    if (status === 'loading') {
      console.log('[Home] loading feed...');
      return;
    }

    if (status === 'error') {
      console.warn('[Home] feed error', {
        code: error?.code,
        message: error?.message,
        statusCode: error?.statusCode,
        details: error?.details,
      });
      return;
    }

    if (status === 'empty' || status === 'success') {
      console.log('[Home] feed response', {
        status,
        cuisines: data?.cuisines?.length ?? 0,
        popularDishes: data?.popularDishes?.length ?? 0,
        bestSellers: data?.bestSellers?.length ?? 0,
        offerCount: data?.offers?.length ?? 0,
        location,
      });
    }
  }, [status, data, error, location]);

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

  const handleCategoryPress = useCallback(
    (category: CuisineCategory) => {
      navigation.navigate('SearchResults', {
        categoryId: category.id,
        categoryName: category.name,
      });
    },
    [navigation],
  );

  if (status === 'loading' && !data) {
    return (
      <View style={styles.screen}>
        <LoadingState message="Loading dishes..." />
        <ActiveOrderFab />
      </View>
    );
  }

  if (status === 'error' && !data) {
    return (
      <View style={styles.screen}>
        <ScrollView
          contentContainerStyle={styles.flexGrow}
          refreshControl={
            <AppRefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          <ErrorState
            message={error?.message ?? 'Unable to load home.'}
            onRetry={retry}
          />
        </ScrollView>
        <ActiveOrderFab />
      </View>
    );
  }

  if (status === 'empty' || !data) {
    return (
      <View style={styles.screen}>
        <ScrollView
          contentContainerStyle={styles.flexGrow}
          refreshControl={
            <AppRefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          <EmptyState
            title="No dishes yet"
            description="This restaurant has no available dishes right now. Pull to retry later."
          />
        </ScrollView>
        <ActiveOrderFab />
      </View>
    );
  }

  if (!isServiceable) {
    return (
      <View
        style={[
          styles.screen,
          { paddingTop: insets.top + spacing.sm },
        ]}
      >
        <View style={styles.top}>
          <AppTopHeader
            onNotificationPress={() => navigation.navigate('Notifications')}
          />
          <HomeHeader
            location={location}
            onLocationPress={() =>
              navigation.navigate('SavedAddresses', { selectMode: true })
            }
          />
        </View>

        <HomeUnserviceableState
          message={unserviceableMessage}
          distanceKm={distanceKm}
          maxDistanceKm={maxDeliveryDistanceKm}
          refreshing={refreshing}
          onRefresh={onRefresh}
          onChangeLocation={() =>
            navigation.navigate('SavedAddresses', { selectMode: true })
          }
          onAddAddress={() => navigation.navigate('AddAddress')}
        />
        <ActiveOrderFab />
      </View>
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
        <AppTopHeader
          onNotificationPress={() => navigation.navigate('Notifications')}
        />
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
        refreshControl={
          <AppRefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <OfferBannerCarousel
          offers={data.offers}
          onPress={() => navigation.navigate('Offers')}
        />

        <View style={styles.section}>
          <CategoryList
            title="Cuisines"
            categories={data.cuisines}
            onCategoryPress={handleCategoryPress}
          />
        </View>

        <View style={styles.section}>
          <FoodSection title="Popular Near You">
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
      <ActiveOrderFab />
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
