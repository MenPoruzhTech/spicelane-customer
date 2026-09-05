import React from 'react';
import {
  FlatList,
  StyleSheet,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppTopHeader } from '@/components/layout/AppTopHeader';
import { AppText } from '@/components/common/AppText';
import { EmptyState } from '@/components/feedback/EmptyState';
import { SearchFieldWithDropdown } from '../components/SearchFieldWithDropdown';
import { SearchResultCard } from '../components/SearchResultCard';
import { useSearchResults } from '../hooks/useSearchResults';
import { colors, spacing } from '@/design-system';
import type { AppStackParamList } from '@/types';
import type { DishSummary } from '@/features/catalog/types/dish';

type Props = NativeStackScreenProps<AppStackParamList, 'SearchResults'>;

export function SearchResultsScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const initialQuery = route.params.query;
  const [query, setQuery] = React.useState(initialQuery);
  const { status, data } = useSearchResults(query);

  const openFoodDetail = (dish: DishSummary) => {
    navigation.navigate('FoodDetail', { dishId: dish.id });
  };

  const handleSubmitSearch = () => {
    const trimmedQuery = query.trim();
    if (!trimmedQuery) {
      return;
    }

    navigation.setParams({ query: trimmedQuery });
  };

  return (
    <View
      style={[
        styles.screen,
        { paddingTop: insets.top + spacing.sm },
      ]}
    >
      <View style={styles.header}>
        <AppTopHeader onBackPress={() => navigation.goBack()} />
        <View style={styles.titleCopy}>
            <AppText variant="headingMedium" color={colors.textPrimary}>
              Search Results
            </AppText>
            <AppText variant="bodySmall" color={colors.textSecondary}>
              {query.trim()
                ? `Showing results for "${query.trim()}"`
                : 'Enter a search term'}
            </AppText>
        </View>
        <SearchFieldWithDropdown
          value={query}
          onChangeText={setQuery}
          onSubmit={handleSubmitSearch}
          onSelectDish={openFoodDetail}
        />
      </View>

      {status === 'empty' ? (
        <EmptyState
          title="No dishes found"
          description={`We could not find any dishes matching "${query.trim()}".`}
        />
      ) : (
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
        />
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
    gap: spacing.md,
    marginBottom: spacing.md,
    zIndex: 10,
  },
  titleCopy: {
    gap: spacing.xs,
  },
  list: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.huge,
    gap: spacing.md,
  },
});
