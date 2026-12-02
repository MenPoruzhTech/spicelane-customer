import React, { useCallback, useMemo, useState } from 'react';
import { showToast } from '@/services/feedback/feedbackBus';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppText } from '@/components/common/AppText';
import { AppIcon, type AppIconName } from '@/components/icons';
import { ScreenTitleHeader } from '@/components/layout/ScreenTitleHeader';
import { AppRefreshControl } from '@/components/feedback/AppRefreshControl';
import { LoadingState } from '@/components/feedback/LoadingState';
import {
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  type CustomerNotification,
} from '../services/notificationsService';
import type { AppStackParamList } from '@/types';
import { colors, dimensions, radius, shadows, spacing } from '@/design-system';

type DaySection = 'Today' | 'Yesterday' | 'Earlier';

const DAY_ORDER: DaySection[] = ['Today', 'Yesterday', 'Earlier'];
const MS_DAY = 24 * 60 * 60 * 1000;

function notificationTimestamp(item: CustomerNotification): number {
  return new Date(item.sentAt || item.createdAt || Date.now()).getTime();
}

function formatRelativeTime(timestamp: number): string {
  const diffMs = Math.max(0, Date.now() - timestamp);
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 1) {
    return 'Just now';
  }
  if (mins < 60) {
    return `${mins}m ago`;
  }
  const hours = Math.floor(mins / 60);
  if (hours < 24) {
    return `${hours}h ago`;
  }
  const days = Math.floor(hours / 24);
  if (days < 7) {
    return `${days}d ago`;
  }
  return new Date(timestamp).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

function daySectionFor(timestamp: number): DaySection {
  const now = new Date();
  const startToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  ).getTime();
  if (timestamp >= startToday) {
    return 'Today';
  }
  if (timestamp >= startToday - MS_DAY) {
    return 'Yesterday';
  }
  return 'Earlier';
}

function iconForNotification(item: CustomerNotification): AppIconName {
  const ref = (item.referenceType || '').toUpperCase();
  const type = (item.type || '').toUpperCase();
  const source = (item.source || '').toUpperCase();

  if (ref === 'ORDER' || type.includes('ORDER')) {
    return 'orders';
  }
  if (
    source === 'CAMPAIGN' ||
    ref === 'OFFER' ||
    type.includes('OFFER') ||
    type.includes('PROMO')
  ) {
    return 'tag';
  }
  return 'notification';
}

function iconColorsFor(item: CustomerNotification, unread: boolean): {
  background: string;
  foreground: string;
} {
  const name = iconForNotification(item);
  if (name === 'tag') {
    return {
      background: colors.secondaryLight,
      foreground: colors.secondary,
    };
  }
  if (name === 'orders') {
    return {
      background: colors.surfaceMuted,
      foreground: unread ? colors.tertiary : colors.textSecondary,
    };
  }
  return {
    background: colors.surfaceMuted,
    foreground: unread ? colors.tertiary : colors.textSecondary,
  };
}

function groupByDay(items: CustomerNotification[]): {
  title: DaySection;
  data: CustomerNotification[];
}[] {
  const buckets: Record<DaySection, CustomerNotification[]> = {
    Today: [],
    Yesterday: [],
    Earlier: [],
  };

  const sorted = [...items].sort(
    (a, b) => notificationTimestamp(b) - notificationTimestamp(a),
  );

  for (const item of sorted) {
    buckets[daySectionFor(notificationTimestamp(item))].push(item);
  }

  return DAY_ORDER.filter(title => buckets[title].length > 0).map(title => ({
    title,
    data: buckets[title],
  }));
}

export function NotificationsScreen() {
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const [items, setItems] = useState<CustomerNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    const result = await listNotifications({ limit: 30 });
    setLoading(false);
    setRefreshing(false);
    if (!result.success) {
      showToast({
        title: 'Notifications',
        message: result.error.message,
        variant: 'error',
      });
      return;
    }
    setItems(result.data);
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const onRead = async (id: string) => {
    const result = await markNotificationRead(id);
    if (!result.success) {
      showToast({
        title: 'Notifications',
        message: result.error.message,
        variant: 'error',
      });
      return;
    }
    setItems(current =>
      current.map(item => (item.id === id ? { ...item, isRead: true } : item)),
    );
  };

  const onReadAll = async () => {
    const result = await markAllNotificationsRead();
    if (!result.success) {
      showToast({
        title: 'Notifications',
        message: result.error.message,
        variant: 'error',
      });
      return;
    }
    setItems(current => current.map(item => ({ ...item, isRead: true })));
  };

  const unreadCount = useMemo(
    () => items.reduce((count, item) => count + (item.isRead ? 0 : 1), 0),
    [items],
  );
  const sections = useMemo(() => groupByDay(items), [items]);

  return (
    <View style={[styles.screen, { paddingTop: insets.top + spacing.sm }]}>
      <View style={styles.header}>
        <ScreenTitleHeader
          title="Notifications"
          onBackPress={() => navigation.goBack()}
          rightSlot={
            unreadCount > 0 ? (
              <View style={styles.headerActions}>
                <View style={styles.unreadChip}>
                  <AppText variant="labelSmall" color={colors.textSecondary}>
                    {unreadCount} new
                  </AppText>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Mark all notifications as read"
                  onPress={() => void onReadAll()}
                  hitSlop={8}
                >
                  <AppText variant="labelMedium" color={colors.textSecondary}>
                    Read all
                  </AppText>
                </Pressable>
              </View>
            ) : null
          }
        />
      </View>

      {loading ? (
        <LoadingState message="Loading notifications..." />
      ) : (
        <ScrollView
          contentContainerStyle={[
            styles.content,
            items.length === 0 ? styles.contentEmpty : null,
          ]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <AppRefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                void load(true);
              }}
            />
          }
        >
          {items.length === 0 ? (
            <View style={styles.emptyWrap}>
              <View style={styles.emptyIconCircle}>
                <AppIcon
                  name="notification"
                  color={colors.primary}
                  size={dimensions.iconSizeLarge}
                />
              </View>
              <AppText
                variant="headingMedium"
                color={colors.textPrimary}
                style={styles.emptyTitle}
              >
                No notifications
              </AppText>
              <AppText
                variant="bodyMedium"
                color={colors.textSecondary}
                style={styles.emptyDescription}
              >
                Order updates and offers will show up here.
              </AppText>
            </View>
          ) : (
            sections.map(section => (
              <View key={section.title} style={styles.section}>
                <AppText variant="labelLarge" color={colors.textPrimary}>
                  {section.title.toUpperCase()}
                </AppText>
                {section.data.map(item => {
                  const unread = !item.isRead;
                  const timestamp = notificationTimestamp(item);
                  const iconName = iconForNotification(item);
                  const iconTone = iconColorsFor(item, unread);
                  const isOrder =
                    item.referenceType === 'ORDER' &&
                    typeof item.referenceId === 'string';

                  return (
                    <Pressable
                      key={item.id}
                      accessibilityRole="button"
                      accessibilityState={{ selected: unread }}
                      onPress={() => {
                        if (unread) {
                          void onRead(item.id);
                        }
                        if (isOrder) {
                          navigation.navigate('OrderTracking', {
                            orderId: item.referenceId as string,
                          });
                        }
                      }}
                      style={[
                        styles.card,
                        shadows.small,
                        unread ? styles.cardUnread : null,
                      ]}
                    >
                      {unread ? <View style={styles.accentBar} /> : null}
                      <View
                        style={[
                          styles.iconWrap,
                          { backgroundColor: iconTone.background },
                        ]}
                      >
                        <AppIcon
                          name={iconName}
                          color={iconTone.foreground}
                          size={dimensions.iconSizeMedium}
                        />
                      </View>
                      <View style={styles.copy}>
                        <View style={styles.titleRow}>
                          <AppText
                            variant="labelLarge"
                            color={colors.textPrimary}
                            style={styles.title}
                            numberOfLines={2}
                          >
                            {item.title}
                          </AppText>
                          {unread ? <View style={styles.unreadDot} /> : null}
                          <AppText
                            variant="caption"
                            color={colors.textTertiary}
                          >
                            {formatRelativeTime(timestamp)}
                          </AppText>
                        </View>
                        {item.message ? (
                          <AppText
                            variant="bodyMedium"
                            color={colors.textSecondary}
                            numberOfLines={3}
                          >
                            {item.message}
                          </AppText>
                        ) : null}
                      </View>
                      {isOrder ? (
                        <AppIcon
                          name="chevronRight"
                          color={colors.textTertiary}
                          size={dimensions.iconSizeSmall}
                        />
                      ) : null}
                    </Pressable>
                  );
                })}
              </View>
            ))
          )}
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
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  unreadChip: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxxl,
    gap: spacing.xl,
  },
  contentEmpty: {
    flexGrow: 1,
  },
  emptyWrap: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.huge,
    gap: spacing.sm,
  },
  emptyIconCircle: {
    width: dimensions.avatarSizeLarge,
    height: dimensions.avatarSizeLarge,
    borderRadius: radius.round,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  emptyTitle: {
    textAlign: 'center',
  },
  emptyDescription: {
    textAlign: 'center',
    lineHeight: 22,
  },
  section: {
    gap: spacing.md,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.lg,
    overflow: 'hidden',
  },
  cardUnread: {
    borderColor: colors.border,
    backgroundColor: colors.surfaceMuted,
  },
  accentBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    backgroundColor: colors.primary,
  },
  iconWrap: {
    width: dimensions.avatarSizeMedium,
    height: dimensions.avatarSizeMedium,
    borderRadius: radius.round,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    flex: 1,
    gap: spacing.xs,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  title: {
    flex: 1,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: radius.round,
    backgroundColor: colors.primary,
  },
});
