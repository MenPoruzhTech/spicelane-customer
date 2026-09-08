import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/common/AppText';
import { AppIcon, type AppIconName } from '@/components/icons';
import { colors, dimensions, radius, spacing } from '@/design-system';

export type MainTabName = 'Home' | 'Orders' | 'Cart' | 'Profile';

interface TabItem {
  name: MainTabName;
  label: string;
  icon: AppIconName;
}

const TABS: TabItem[] = [
  { name: 'Home', label: 'Home', icon: 'home' },
  { name: 'Orders', label: 'Orders', icon: 'orders' },
  { name: 'Cart', label: 'Cart', icon: 'cart' },
  { name: 'Profile', label: 'Profile', icon: 'profile' },
];

interface MainTabBarProps {
  activeTab: MainTabName;
  cartItemCount: number;
  onChange: (tab: MainTabName) => void;
}

export function MainTabBar({
  activeTab,
  cartItemCount,
  onChange,
}: MainTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.bar,
        { paddingBottom: Math.max(insets.bottom, spacing.sm) },
      ]}
    >
      {TABS.map(tab => {
        const isActive = tab.name === activeTab;
        const color = isActive ? colors.primary : colors.textTertiary;

        return (
          <Pressable
            key={tab.name}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={
              tab.name === 'Cart' && cartItemCount > 0
                ? `Cart, ${cartItemCount} items`
                : tab.label
            }
            onPress={() => onChange(tab.name)}
            style={styles.tab}
          >
            <View>
              <AppIcon
                name={tab.icon}
                color={color}
                size={dimensions.iconSizeMedium}
              />
              {tab.name === 'Cart' && cartItemCount > 0 ? (
                <View style={styles.badge}>
                  <AppText variant="labelSmall" color={colors.textOnPrimary}>
                    {cartItemCount}
                  </AppText>
                </View>
              ) : null}
            </View>
            <AppText
              variant="labelSmall"
              color={color}
              style={styles.tabLabel}
            >
              {tab.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    minHeight: dimensions.bottomTabHeight,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: dimensions.minTouchTarget,
    gap: spacing.xs,
    paddingBottom: spacing.xs,
  },
  tabLabel: {
    includeFontPadding: false,
    textAlign: 'center',
  },
  badge: {
    position: 'absolute',
    top: -spacing.xs,
    right: -spacing.sm,
    minWidth: spacing.lg,
    height: spacing.lg,
    borderRadius: radius.round,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xs,
  },
});
