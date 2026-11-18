import React, { useCallback } from 'react';
import { FlatList, ScrollView, StyleSheet, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppTopHeader } from '@/components/layout/AppTopHeader';
import { AppText } from '@/components/common/AppText';
import { AppRefreshControl } from '@/components/feedback/AppRefreshControl';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingState } from '@/components/feedback/LoadingState';
import { usePullToRefresh } from '@/hooks/usePullToRefresh';
import { SearchFieldWithDropdown } from '../components/SearchFieldWithDropdown';
import { SearchResultCard } from '../components/SearchResultCard';
import { useSearchResults } from '../hooks/useSearchResults';
import { colors, spacing } from '@/design-system';
import type { AppStackParamList } from '@/types';
import type { DishSummary } from '@/features/catalog/types/dish';

type Props = NativeStackScreenProps<AppStackParamList, 'SearchResults'>;

export function SearchResultsScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const categoryId = route.params.categoryId?.trim() || undefined;
  const categoryName = route.params.categoryName?.trim() || undefined;
  const categoryMode = Boolean(categoryId);
  const initialQuery = route.params.query ?? '';
  const [query, setQuery] = React.useState(initialQuery);
  const { status, data, error, refresh, retry } = useSearchResults({
    query,
    categoryId,
  });
  const { refreshing, onRefresh } = usePullToRefresh(
    useCallback(() => refresh({ silent: true }), [refresh]),
  );

  const openFoodDetail = (dish: DishSummary) => {
    navigation.navigate('FoodDetail', { dishId: dish.id });
  };

  const handleSubmitSearch = () => {
    const trimmedQuery = query.trim();
    navigation.setParams({
      query: trimmedQuery || undefined,
      categoryId,
      categoryName,
    });
  };

  let body: React.ReactNode;
  if (!categoryMode && !query.trim()) {
    body = (
      <EmptyState
        title="Search the menu"
        description="Type a dish name to find something delicious."
      />
    );
  } else if (status === 'loading') {
    body = (
      <LoadingState
        message={categoryMode ? 'Loading dishes...' : 'Searching...'}
      />
    );
  } else if (status === 'error') {
    body = (
      <ScrollView
        contentContainerStyle={styles.flexGrow}
        refreshControl={
          <AppRefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <ErrorState
          message={error?.message ?? 'Search failed. Please try again.'}
          onRetry={retry}
        />
      </ScrollView>
    );
  } else if (status === 'empty') {
    body = (
      <ScrollView
        contentContainerStyle={styles.flexGrow}
        refreshControl={
          <AppRefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <EmptyState
          title="No dishes found"
          description={
            categoryMode
              ? query.trim()
                ? `No ${categoryName ?? 'category'} dishes match "${query.trim()}".`
                : `No dishes in ${categoryName ?? 'this category'} right now.`
              : `We could not find any dishes matching "${query.trim()}".`
          }
        />
      </ScrollView>
    );
  } else {
    body = (
      <FlatList
        data={data}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <SearchResultCard
            dish={item}
            onPress={openFoodDetail}
            onAddPress={openFoodDetail}
          />
        )}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        initialNumToRender={8}
        maxToRenderPerBatch={8}
        windowSize={7}
        removeClippedSubviews
        refreshControl={
          <AppRefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      />
    );
  }

  const subtitle = categoryMode
    ? query.trim()
      ? `${categoryName ?? 'Category'} · "${query.trim()}"`
      : categoryName
        ? `Dishes in ${categoryName}`
        : 'Category dishes'
    : query.trim()
      ? `Showing results for "${query.trim()}"`
      : 'Enter a search term';

  return (
    <View
      style={[styles.screen, { paddingTop: insets.top + spacing.sm }]}
    >
      <View style={styles.header}>
        <AppTopHeader onBackPress={() => navigation.goBack()} />
        <View style={styles.titleCopy}>
          <AppText variant="headingMedium" color={colors.textPrimary}>
            {categoryMode ? categoryName || 'Category' : 'Search Results'}
          </AppText>
          <AppText variant="bodySmall" color={colors.textSecondary}>
            {subtitle}
          </AppText>
        </View>
        <SearchFieldWithDropdown
          value={query}
          onChangeText={setQuery}
          onSubmit={handleSubmitSearch}
          onSelectDish={openFoodDetail}
          sharedResults={{ status, data }}
        />
      </View>

      {body}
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
    gap: spacing.md,
    marginBottom: spacing.md,
    zIndex: 10,
  },
  titleCopy: {
    gap: spacing.xs,
  },
  flexGrow: {
    flexGrow: 1,
  },
  list: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.huge,
    gap: spacing.md,
  },
});
