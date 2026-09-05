import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common/AppText';
import { AppIcon } from '@/components/icons';
import { colors, dimensions, radius, shadows, spacing } from '@/design-system';
import { formatCurrency } from '@/utils/formatCurrency';
import {
  PAYMENT_METHODS,
  getPaymentMethod,
  type PaymentMethodId,
} from '../constants/paymentMethods';

interface CartPaymentFooterProps {
  selectedMethodId: PaymentMethodId;
  totalAmount: number;
  onSelectMethod: (methodId: PaymentMethodId) => void;
  onPayPress: () => void;
}

export function CartPaymentFooter({
  selectedMethodId,
  totalAmount,
  onSelectMethod,
  onPayPress,
}: CartPaymentFooterProps) {
  const [isPickerVisible, setIsPickerVisible] = useState(false);
  const selectedMethod = getPaymentMethod(selectedMethodId);

  return (
    <>
      <View style={[styles.container, shadows.medium]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Change payment method"
          onPress={() => setIsPickerVisible(true)}
          style={styles.paymentSelector}
        >
          <AppIcon
            name="cash"
            color={colors.secondary}
            size={dimensions.iconSizeMedium}
          />
          <View style={styles.paymentCopy}>
            <View style={styles.payUsingRow}>
              <AppText variant="labelSmall" color={colors.textSecondary}>
                PAY USING
              </AppText>
              <AppText variant="labelSmall" color={colors.textSecondary}>
                ▲
              </AppText>
            </View>
            <AppText variant="labelLarge" color={colors.textPrimary}>
              {selectedMethod.label}
            </AppText>
          </View>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Pay ${formatCurrency(totalAmount)}`}
          onPress={onPayPress}
          style={styles.payButton}
        >
          <AppText variant="labelLarge" color={colors.textOnSecondary}>
            Pay {formatCurrency(totalAmount)}
          </AppText>
        </Pressable>
      </View>

      <Modal
        visible={isPickerVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsPickerVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setIsPickerVisible(false)}
        >
          <View style={styles.modalSheet}>
            <AppText variant="headingSmall" color={colors.textPrimary}>
              Select Payment Method
            </AppText>
            {PAYMENT_METHODS.map(method => {
              const isSelected = method.id === selectedMethodId;

              return (
                <Pressable
                  key={method.id}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: isSelected }}
                  onPress={() => {
                    onSelectMethod(method.id);
                    setIsPickerVisible(false);
                  }}
                  style={[
                    styles.modalOption,
                    isSelected && styles.modalOptionSelected,
                  ]}
                >
                  <AppText variant="labelLarge" color={colors.textPrimary}>
                    {method.label}
                  </AppText>
                  <AppText variant="bodySmall" color={colors.textSecondary}>
                    {method.description}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  paymentSelector: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: dimensions.minTouchTarget,
  },
  paymentCopy: {
    flex: 1,
    gap: spacing.xs,
  },
  payUsingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  payButton: {
    minWidth: 132,
    minHeight: dimensions.buttonHeight,
    borderRadius: radius.pill,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.md,
  },
  modalOption: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  modalOptionSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.surfaceMuted,
  },
});
