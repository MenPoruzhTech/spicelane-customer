import React, { useCallback, useRef, useState } from 'react';
import {
  FlatList,
  Image,
  ListRenderItem,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppButton } from '@/components/common/AppButton';
import { AppText } from '@/components/common/AppText';
import { OnboardingPagination } from '@/components/auth/OnboardingPagination';
import { images } from '@/assets';
import { ONBOARDING_SLIDES, OnboardingSlide } from '@/constants/onboarding';
import { colors, radius, shadows, spacing } from '@/design-system';
import type { AuthStackParamList } from '@/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Onboarding'>;

export function OnboardingScreen({ navigation }: Props) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const listRef = useRef<FlatList<OnboardingSlide>>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const isLastSlide = activeIndex === ONBOARDING_SLIDES.length - 1;
  const logoWidth = Math.min(width * 0.62, 280);
  const heroHeight = height * 0.58;

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: Array<{ index?: number }> }) => {
      const index = viewableItems[0]?.index;
      if (index !== undefined) {
        setActiveIndex(index);
      }
    },
  ).current;

  const goToLogin = useCallback(() => {
    navigation.replace('Login');
  }, [navigation]);

  const handleNext = () => {
    if (isLastSlide) {
      goToLogin();
      return;
    }

    listRef.current?.scrollToIndex({
      index: activeIndex + 1,
      animated: true,
    });
  };

  const renderSlide: ListRenderItem<OnboardingSlide> = ({ item }) => {
    if (item.type === 'hero') {
      return (
        <View style={[styles.slide, { width }]}>
          <View style={[styles.heroArea, { height: heroHeight }]}>
            <View style={styles.heroOverlay} />
            <View style={styles.heroBadge}>
              <Image
                source={images.logo}
                style={styles.heroLogo}
                resizeMode="contain"
              />
            </View>
          </View>

          <View style={[styles.heroCard, shadows.large]}>
            <AppText variant="headingLarge" color={colors.textPrimary}>
              {item.title}
            </AppText>
            <AppText
              variant="bodyMedium"
              color={colors.textSecondary}
              style={styles.heroDescription}
            >
              {item.description}
            </AppText>
          </View>
        </View>
      );
    }

    return (
      <View style={[styles.slide, styles.centeredSlide, { width }]}>
        <Image
          source={images.logo}
          style={[styles.logo, { width: logoWidth }]}
          resizeMode="contain"
        />

        {item.tagline ? (
          <AppText
            variant="bodyLarge"
            color={colors.textSecondary}
            style={styles.tagline}
          >
            {item.tagline}
          </AppText>
        ) : null}

        {item.title ? (
          <AppText
            variant="headingMedium"
            color={colors.textPrimary}
            style={styles.featureTitle}
          >
            {item.title}
          </AppText>
        ) : null}

        {item.description ? (
          <AppText
            variant="bodyMedium"
            color={colors.textSecondary}
            style={styles.featureDescription}
          >
            {item.description}
          </AppText>
        ) : null}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        ref={listRef}
        data={ONBOARDING_SLIDES}
        keyExtractor={item => item.id}
        renderItem={renderSlide}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={{ viewAreaCoveragePercentThreshold: 60 }}
        getItemLayout={(_, index) => ({
          length: width,
          offset: width * index,
          index,
        })}
      />

      <View
        style={[
          styles.footer,
          { paddingBottom: Math.max(insets.bottom, spacing.lg) },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          onPress={goToLogin}
          style={styles.skipButton}
        >
          <AppText variant="labelLarge" color={colors.textPrimary}>
            Skip
          </AppText>
        </Pressable>

        <OnboardingPagination
          total={ONBOARDING_SLIDES.length}
          activeIndex={activeIndex}
        />

        <AppButton
          title={isLastSlide ? 'Get Started' : 'Next  →'}
          onPress={handleNext}
          style={styles.nextButton}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  slide: {
    flex: 1,
  },
  centeredSlide: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingBottom: 140,
  },
  logo: {
    height: 120,
  },
  tagline: {
    marginTop: spacing.lg,
    textAlign: 'center',
  },
  featureTitle: {
    marginTop: spacing.xl,
    textAlign: 'center',
  },
  featureDescription: {
    marginTop: spacing.sm,
    textAlign: 'center',
    maxWidth: 320,
  },
  heroArea: {
    backgroundColor: '#3D2C2A',
    overflow: 'hidden',
  },
  heroOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(27, 28, 25, 0.25)',
  },
  heroBadge: {
    position: 'absolute',
    top: spacing.huge,
    left: spacing.lg,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  heroLogo: {
    width: 120,
    height: 36,
  },
  heroCard: {
    flex: 1,
    marginTop: -spacing.xxxl,
    backgroundColor: colors.background,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xxxl,
    paddingBottom: 120,
  },
  heroDescription: {
    marginTop: spacing.md,
    lineHeight: 24,
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    backgroundColor: colors.background,
  },
  skipButton: {
    minWidth: 64,
    paddingVertical: spacing.sm,
  },
  nextButton: {
    minWidth: 132,
  },
});
