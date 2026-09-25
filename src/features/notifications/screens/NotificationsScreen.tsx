import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppText } from '@/components/common/AppText';
import { ScreenTitleHeader } from '@/components/layout/ScreenTitleHeader';
import { AppRefreshControl } from '@/components/feedback/AppRefreshControl';
import { EmptyState } from '@/components/feedback/EmptyState';
import {
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  type CustomerNotification,
} from '../services/notificationsService';
import type { AppStackParamList } from '@/types';
import { colors, radius, spacing } from '@/design-system';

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
    const result = await listNotifications();
    setLoading(false);
    setRefreshing(false);
    if (!result.success) {
      Alert.alert('Notifications', result.error.message);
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
      Alert.alert('Notifications', result.error.message);
      return;
    }
    setItems(current =>
      current.map(item => (item.id === id ? { ...item, isRead: true } : item)),
    );
  };

  const onReadAll = async () => {
    const result = await markAllNotificationsRead();
    if (!result.success) {
      Alert.alert('Notifications', result.error.message);
      return;
    }
    setItems(current => current.map(item => ({ ...item, isRead: true })));
  };

  const hasUnread = items.some(item => !item.isRead);

  return (
    <View style={[styles.screen, { paddingTop: insets.top + spacing.sm }]}>
      <View style={styles.header}>
        <ScreenTitleHeader
          title="Notifications"
          onBackPress={() => navigation.goBack()}
          rightSlot={
            hasUnread ? (
              <Pressable onPress={() => void onReadAll()}>
                <AppText variant="labelMedium" color={colors.primary}>
                  Read all
                </AppText>
              </Pressable>
            ) : null
          }
        />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <AppRefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              void load(true);
            }}
          />
        }
      >
        {loading ? <ActivityIndicator color={colors.primary} /> : null}
        {!loading && items.length === 0 ? (
          <EmptyState
            title="No notifications"
            description="Order updates and offers will show up here."
          />
        ) : null}
        {items.map(item => (
          <Pressable
            key={item.id}
            onPress={() => {
              if (!item.isRead) {
                void onRead(item.id);
              }
              if (
                item.referenceType === 'ORDER' &&
                typeof item.referenceId === 'string'
              ) {
                navigation.navigate('OrderTracking', {
                  orderId: item.referenceId,
                });
              }
            }}
            style={[styles.card, !item.isRead && styles.unread]}
          >
            <AppText variant="labelLarge" color={colors.textPrimary}>
              {item.title}
            </AppText>
            {item.message ? (
              <AppText variant="bodyMedium" color={colors.textSecondary}>
                {item.message}
              </AppText>
            ) : null}
            <AppText variant="caption" color={colors.textTertiary}>
              {new Date(
                item.sentAt || item.createdAt || Date.now(),
              ).toLocaleString()}
            </AppText>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxxl,
    gap: spacing.md,
    flexGrow: 1,
  },
  card: {
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  unread: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
});
