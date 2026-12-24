import React, { useCallback, useRef, useState } from 'react';
import {
  FlatList,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  StyleSheet,
  View,
} from 'react-native';
import { colors, radius, spacing } from '@/design-system';
import type { HomeOffer } from '../types/home';
import { OfferBanner } from './OfferBanner';

interface OfferBannerCarouselProps {
  offers: HomeOffer[];
  onPress?: () => void;
}

export function OfferBannerCarousel({
  offers,
  onPress,
}: OfferBannerCarouselProps) {
  const [width, setWidth] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const viewabilityConfig = useRef({
    viewAreaCoveragePercentThreshold: 60,
  }).current;

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: Array<{ index?: number | null }> }) => {
      const index = viewableItems[0]?.index;
      if (typeof index === 'number') {
        setActiveIndex(index);
      }
    },
  ).current;

  const onMomentumScrollEnd = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (width <= 0) {
        return;
      }
      const next = Math.round(event.nativeEvent.contentOffset.x / width);
      setActiveIndex(next);
    },
    [width],
  );

  if (offers.length === 0) {
    return null;
  }

  return (
    <View
      style={styles.wrap}
      onLayout={event => {
        const next = event.nativeEvent.layout.width;
        if (next > 0 && next !== width) {
          setWidth(next);
        }
      }}
    >
      {width > 0 ? (
        <FlatList
          data={offers}
          keyExtractor={item => item.id}
          horizontal
          pagingEnabled
          bounces={offers.length > 1}
          scrollEnabled={offers.length > 1}
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={onMomentumScrollEnd}
          onViewableItemsChanged={onViewableItemsChanged}
          viewabilityConfig={viewabilityConfig}
          getItemLayout={(_, index) => ({
            length: width,
            offset: width * index,
            index,
          })}
          renderItem={({ item }) => (
            <View style={{ width }}>
              <OfferBanner offer={item} onPress={onPress} />
            </View>
          )}
        />
      ) : null}

      {offers.length > 1 ? (
        <View style={styles.dots}>
          {offers.map((offer, index) => (
            <View
              key={offer.id}
              style={[
                styles.dot,
                index === activeIndex ? styles.dotActive : styles.dotInactive,
              ]}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.sm,
  },
  dots: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  dot: {
    height: spacing.sm,
    borderRadius: radius.pill,
  },
  dotActive: {
    width: spacing.xl,
    backgroundColor: colors.primary,
  },
  dotInactive: {
    width: spacing.sm,
    backgroundColor: colors.border,
  },
});
