import React, { useCallback } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppText } from '@/components/common/AppText';
import { AppVersionText } from '@/components/common/AppVersionText';
import { AppIcon } from '@/components/icons';
import { ScreenTitleHeader } from '@/components/layout/ScreenTitleHeader';
import { AppRefreshControl } from '@/components/feedback/AppRefreshControl';
import { usePullToRefresh } from '@/hooks/usePullToRefresh';
import { useHelpSupport } from '../hooks/useHelpSupport';
import type { AppStackParamList } from '@/types';
import {
  colors,
  dimensions,
  radius,
  shadows,
  spacing,
  typography,
} from '@/design-system';

export function HelpSupportScreen() {
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const {
    query,
    setQuery,
    faqs,
    expandedId,
    toggleFaq,
    callSupport,
    contactAdmin,
    chatSupport,
    refresh,
  } = useHelpSupport();
  const { refreshing, onRefresh } = usePullToRefresh(
    useCallback(() => refresh(), [refresh]),
  );

  return (
    <View style={[styles.screen, { paddingTop: insets.top + spacing.sm }]}>
      <View style={styles.header}>
        <ScreenTitleHeader
          title="Help & Support"
          onBackPress={() => navigation.goBack()}
        />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <AppRefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.searchBox}>
          <AppIcon name="search" color={colors.textTertiary} size={20} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search help topics"
            placeholderTextColor={colors.textTertiary}
            style={styles.searchInput}
          />
        </View>

        <AppText variant="headingSmall" color={colors.textPrimary}>
          Frequently Asked Questions
        </AppText>

        <View style={[styles.faqCard, shadows.small]}>
          {faqs.map((faq, index) => {
            const isExpanded = expandedId === faq.id;

            return (
              <View key={faq.id}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => toggleFaq(faq.id)}
                  style={[
                    styles.faqRow,
                    index < faqs.length - 1 && !isExpanded && styles.faqBorder,
                  ]}
                >
                  <AppText
                    variant="labelLarge"
                    color={colors.textPrimary}
                    style={styles.faqQuestion}
                  >
                    {faq.question}
                  </AppText>
                  <AppIcon
                    name="chevronDown"
                    color={colors.textTertiary}
                    size={18}
                  />
                </Pressable>
                {isExpanded ? (
                  <View
                    style={[
                      styles.faqAnswer,
                      index < faqs.length - 1 && styles.faqBorder,
                    ]}
                  >
                    <AppText variant="bodyMedium" color={colors.textSecondary}>
                      {faq.answer}
                    </AppText>
                  </View>
                ) : null}
              </View>
            );
          })}
        </View>

        <AppText variant="headingSmall" color={colors.textPrimary}>
          Contact Support
        </AppText>

        <View style={styles.contactRow}>
          <Pressable
            accessibilityRole="button"
            onPress={callSupport}
            style={styles.contactCard}
          >
            <View style={styles.contactIcon}>
              <AppIcon name="phone" color={colors.primary} size={22} />
            </View>
            <AppText variant="labelLarge" color={colors.textPrimary}>
              Call Support
            </AppText>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={contactAdmin}
            style={styles.contactCard}
          >
            <View style={styles.contactIcon}>
              <AppIcon name="headset" color={colors.primary} size={22} />
            </View>
            <AppText variant="labelLarge" color={colors.textPrimary}>
              Contact Admin
            </AppText>
          </Pressable>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={chatSupport}
          style={styles.chatButton}
        >
          <AppIcon name="chat" color={colors.textOnPrimary} size={20} />
          <AppText variant="labelLarge" color={colors.textOnPrimary}>
            Chat Support
          </AppText>
        </Pressable>

        <AppVersionText style={styles.version} showEnvironment />
      </ScrollView>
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
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxxl,
    gap: spacing.lg,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: dimensions.inputHeight,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
    paddingHorizontal: spacing.lg,
  },
  searchInput: {
    ...typography.bodyMedium,
    flex: 1,
    color: colors.textPrimary,
    paddingVertical: spacing.sm,
  },
  faqCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    overflow: 'hidden',
  },
  faqRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
  },
  faqBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.divider,
  },
  faqQuestion: {
    flex: 1,
  },
  faqAnswer: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  contactRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  contactCard: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.md,
  },
  contactIcon: {
    width: 48,
    height: 48,
    borderRadius: radius.round,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chatButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    minHeight: dimensions.buttonHeight,
    borderRadius: radius.lg,
    backgroundColor: colors.primary,
  },
  version: {
    marginTop: spacing.md,
  },
});
