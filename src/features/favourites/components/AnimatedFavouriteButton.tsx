import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { AppIcon } from '@/components/icons';
import { colors, dimensions } from '@/design-system';

interface AnimatedFavouriteButtonProps {
  isFavourite: boolean;
  onToggle: () => void;
  disabled?: boolean;
  size?: number;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

export function AnimatedFavouriteButton({
  isFavourite,
  onToggle,
  disabled = false,
  size = dimensions.iconSizeMedium,
  style,
  accessibilityLabel,
}: AnimatedFavouriteButtonProps) {
  const fillAnim = useRef(new Animated.Value(isFavourite ? 1 : 0)).current;
  const pressScale = useRef(new Animated.Value(1)).current;
  const isFirstMount = useRef(true);

  useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      fillAnim.setValue(isFavourite ? 1 : 0);
      return;
    }

    if (isFavourite) {
      fillAnim.setValue(0);
      Animated.spring(fillAnim, {
        toValue: 1,
        tension: 120,
        friction: 4,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(fillAnim, {
        toValue: 0,
        duration: 160,
        useNativeDriver: true,
      }).start();
    }
  }, [isFavourite, fillAnim]);

  const handlePressIn = () => {
    Animated.spring(pressScale, {
      toValue: 0.82,
      useNativeDriver: true,
      speed: 50,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(pressScale, {
      toValue: 1,
      useNativeDriver: true,
      friction: 4,
      tension: 100,
    }).start();
  };

  const fillScale = fillAnim.interpolate({
    inputRange: [0, 0.6, 1],
    outputRange: [0, 1.35, 1],
  });

  const fillOpacity = fillAnim.interpolate({
    inputRange: [0, 0.25, 1],
    outputRange: [0, 1, 1],
  });

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        accessibilityLabel ??
        (isFavourite ? 'Remove from favourites' : 'Add to favourites')
      }
      onPress={onToggle}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled}
      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      style={[styles.button, style]}
    >
      <Animated.View
        style={[
          styles.iconWrapper,
          { width: size, height: size },
          { transform: [{ scale: pressScale }] },
        ]}
      >
        {/* Outline heart (visible when not favourited) */}
        <AppIcon
          name="heart"
          color={colors.textTertiary}
          size={size}
        />

        {/* Filled heart (animates scale & opacity on toggle) */}
        <Animated.View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            styles.centered,
            {
              transform: [{ scale: fillScale }],
              opacity: fillOpacity,
            },
          ]}
        >
          <AppIcon
            name="heart"
            color={colors.primary}
            fill={colors.primary}
            size={size}
          />
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
