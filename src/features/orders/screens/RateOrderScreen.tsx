import React, { useCallback, useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { showModal, showToast } from '@/services/feedback/feedbackBus';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppButton } from '@/components/common/AppButton';
import { AppText } from '@/components/common/AppText';
import { AppTopHeader } from '@/components/layout/AppTopHeader';
import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingState } from '@/components/feedback/LoadingState';
import { colors, radius, spacing, typography } from '@/design-system';
import type { AppStackParamList } from '@/types';
import { StarRatingInput } from '../components/StarRatingInput';
import {
  createOrderReview,
  getOrder,
  getOrderReview,
} from '../services/ordersApi';

type Props = NativeStackScreenProps<AppStackParamList, 'RateOrder'>;

export function RateOrderScreen({ navigation, route }: Props) {
  const { orderId } = route.params;
  const insets = useSafeAreaInsets();
  const [status, setStatus] = useState<'loading' | 'ready' | 'done' | 'error'>(
    'loading',
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [foodRating, setFoodRating] = useState(0);
  const [deliveryRating, setDeliveryRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [existingSummary, setExistingSummary] = useState<string | null>(null);

  const load = useCallback(async () => {
    setStatus('loading');
    setErrorMessage(null);

    const orderResult = await getOrder(orderId);
    if (!orderResult.success) {
      setStatus('error');
      setErrorMessage(orderResult.error.message);
      return;
    }

    if (orderResult.data.status !== 'DELIVERED') {
      setStatus('error');
      setErrorMessage('Only delivered orders can be reviewed.');
      return;
    }

    const existing = orderResult.data.reviews?.[0];
    if (existing) {
      setExistingSummary(
        `Food ${existing.foodRating}/5 · Delivery ${existing.deliveryRating}/5`,
      );
      setFoodRating(existing.foodRating);
      setDeliveryRating(existing.deliveryRating);
      setComment(existing.comment?.trim() ?? '');
      setStatus('done');
      return;
    }

    const reviewResult = await getOrderReview(orderId);
    if (reviewResult.success) {
      setExistingSummary(
        `Food ${reviewResult.data.foodRating}/5 · Delivery ${reviewResult.data.deliveryRating}/5`,
      );
      setFoodRating(reviewResult.data.foodRating);
      setDeliveryRating(reviewResult.data.deliveryRating);
      setComment(reviewResult.data.comment?.trim() ?? '');
      setStatus('done');
      return;
    }

    setStatus('ready');
  }, [orderId]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleSubmit = async () => {
    if (foodRating < 1 || deliveryRating < 1) {
      showToast({
        title: 'Ratings required',
        message: 'Please rate both food and delivery.',
        variant: 'warning',
      });
      return;
    }

    setSubmitting(true);
    const result = await createOrderReview(orderId, {
      foodRating,
      deliveryRating,
      comment: comment.trim() || undefined,
    });
    setSubmitting(false);

    if (!result.success) {
      showToast({
        title: 'Review',
        message: result.error.message,
        variant: 'error',
      });
      return;
    }

    showModal({
      title: 'Thank you',
      message: 'Your review has been submitted.',
      variant: 'success',
      cancelable: false,
      actions: [
        {
          label: 'OK',
          style: 'primary',
          onPress: () => navigation.goBack(),
        },
      ],
    });
  };

  if (status === 'loading') {
    return <LoadingState message="Loading review..." />;
  }

  if (status === 'error') {
    return (
      <ErrorState
        message={errorMessage ?? 'Unable to load review.'}
        onRetry={() => {
          void load();
        }}
      />
    );
  }

  return (
    <View style={[styles.screen, { paddingTop: insets.top + spacing.sm }]}>
      <View style={styles.header}>
        <AppTopHeader
          onBackPress={() => navigation.goBack()}
          backAccessibilityLabel="Close rate order"
        />
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + spacing.xxxl },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <AppText variant="headingLarge" color={colors.textPrimary}>
          Rate your order
        </AppText>
        <AppText variant="bodyMedium" color={colors.textSecondary}>
          {status === 'done'
            ? 'You have already reviewed this order.'
            : 'Share how the food and delivery were.'}
        </AppText>

        {existingSummary ? (
          <AppText variant="labelMedium" color={colors.textSecondary}>
            {existingSummary}
          </AppText>
        ) : null}

        <StarRatingInput
          label="Food"
          value={foodRating}
          onChange={status === 'done' ? () => undefined : setFoodRating}
        />
        <StarRatingInput
          label="Delivery"
          value={deliveryRating}
          onChange={status === 'done' ? () => undefined : setDeliveryRating}
        />

        <View style={styles.commentBlock}>
          <AppText variant="labelLarge" color={colors.textPrimary}>
            Comment (optional)
          </AppText>
          <TextInput
            value={comment}
            onChangeText={setComment}
            editable={status !== 'done'}
            placeholder="Tell us more…"
            placeholderTextColor={colors.textTertiary}
            multiline
            maxLength={1000}
            style={styles.commentInput}
          />
        </View>

        {status === 'ready' ? (
          <AppButton
            title="Submit review"
            loading={submitting}
            onPress={() => {
              void handleSubmit();
            }}
            fullWidth
          />
        ) : null}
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
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    gap: spacing.xl,
  },
  commentBlock: {
    gap: spacing.sm,
  },
  commentInput: {
    ...typography.bodyMedium,
    minHeight: 112,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    color: colors.textPrimary,
    backgroundColor: colors.surface,
    textAlignVertical: 'top',
  },
});
