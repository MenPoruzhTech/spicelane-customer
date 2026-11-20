import React, { useEffect, useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  View,
  Keyboard,
  Platform,
  ScrollView,
  type KeyboardEvent,
} from 'react-native';
import { AppText } from '@/components/common/AppText';
import { AppInput } from '@/components/common/AppInput';
import { colors, radius, spacing } from '@/design-system';

const PRESET_REASONS = [
  'Ordered by mistake',
  'Waiting too long',
  'Changed my mind',
  'Wrong address / items',
] as const;

const OTHER = 'Other';
const MAX_REASON_LEN = 500;

interface CancelOrderReasonModalProps {
  visible: boolean;
  busy?: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void;
}

export function CancelOrderReasonModal({
  visible,
  busy = false,
  onClose,
  onConfirm,
}: CancelOrderReasonModalProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const [otherText, setOtherText] = useState('');
  const [keyboardOffset, setKeyboardOffset] = useState(0);

  useEffect(() => {
    if (!visible) {
      setSelected(null);
      setOtherText('');
      setKeyboardOffset(0);
    }
  }, [visible]);

  useEffect(() => {
    if (!visible) {
      return;
    }

    const onShow = (event: KeyboardEvent) => {
      setKeyboardOffset(event.endCoordinates.height);
    };
    const onHide = () => {
      setKeyboardOffset(0);
    };

    const showEvent =
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent =
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const showSub = Keyboard.addListener(showEvent, onShow);
    const hideSub = Keyboard.addListener(hideEvent, onHide);

    return () => {
      showSub.remove();
      hideSub.remove();
      setKeyboardOffset(0);
    };
  }, [visible]);

  const reason = useMemo(() => {
    if (!selected) {
      return '';
    }
    if (selected === OTHER) {
      return otherText.trim();
    }
    return selected;
  }, [otherText, selected]);

  const canSubmit = reason.length > 0 && reason.length <= MAX_REASON_LEN && !busy;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={busy ? undefined : onClose}
    >
      <View style={styles.overlay}>
        <Pressable
          style={styles.backdrop}
          onPress={busy ? undefined : onClose}
          accessibilityRole="button"
          accessibilityLabel="Dismiss"
        />
        <View
          style={[
            styles.sheet,
            keyboardOffset > 0 ? { marginBottom: keyboardOffset } : null,
          ]}
        >
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            bounces={false}
            contentContainerStyle={styles.sheetContent}
          >
            <AppText variant="headingSmall" color={colors.textPrimary}>
              Cancel order?
            </AppText>
            <AppText variant="bodyMedium" color={colors.textSecondary}>
              Tell us why you are cancelling. Required by the restaurant.
            </AppText>

            <View style={styles.chips}>
              {PRESET_REASONS.map(label => {
                const isOn = selected === label;
                return (
                  <Pressable
                    key={label}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isOn }}
                    disabled={busy}
                    onPress={() => setSelected(label)}
                    style={[styles.chip, isOn && styles.chipSelected]}
                  >
                    <AppText
                      variant="labelLarge"
                      color={isOn ? colors.primary : colors.textPrimary}
                    >
                      {label}
                    </AppText>
                  </Pressable>
                );
              })}
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: selected === OTHER }}
                disabled={busy}
                onPress={() => setSelected(OTHER)}
                style={[
                  styles.chip,
                  selected === OTHER && styles.chipSelected,
                ]}
              >
                <AppText
                  variant="labelLarge"
                  color={
                    selected === OTHER ? colors.primary : colors.textPrimary
                  }
                >
                  {OTHER}
                </AppText>
              </Pressable>
            </View>

            {selected === OTHER ? (
              <AppInput
                label="Reason"
                required
                value={otherText}
                onChangeText={setOtherText}
                placeholder="Type your reason"
                editable={!busy}
                maxLength={MAX_REASON_LEN}
                autoFocus
              />
            ) : null}

            <View style={styles.actions}>
              <Pressable
                accessibilityRole="button"
                disabled={busy}
                onPress={onClose}
                style={styles.keepButton}
              >
                <AppText variant="labelLarge" color={colors.textPrimary}>
                  Keep order
                </AppText>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                disabled={!canSubmit}
                onPress={() => onConfirm(reason)}
                style={[
                  styles.confirmButton,
                  !canSubmit && styles.confirmDisabled,
                ]}
              >
                <AppText variant="labelLarge" color={colors.textOnPrimary}>
                  {busy ? 'Cancelling…' : 'Cancel order'}
                </AppText>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: colors.overlay,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    maxHeight: '90%',
  },
  sheetContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xxxl,
    gap: spacing.md,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    minHeight: 40,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceMuted,
    justifyContent: 'center',
  },
  chipSelected: {
    backgroundColor: colors.primaryLight,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  keepButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: radius.lg,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmDisabled: {
    opacity: 0.45,
  },
});
