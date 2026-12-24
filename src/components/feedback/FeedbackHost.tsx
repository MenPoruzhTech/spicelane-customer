import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/common/AppText';
import { images } from '@/assets';
import {
  subscribeModal,
  subscribeToast,
  type ModalAction,
  type ModalPayload,
  type ModalVariant,
  type ToastPayload,
  type ToastVariant,
} from '@/services/feedback/feedbackBus';
import { colors, radius, shadows, spacing } from '@/design-system';

function toastTone(variant: ToastVariant) {
  if (variant === 'success') {
    return {
      accent: colors.secondary,
      iconSource: images.alertSuccess,
    };
  }
  if (variant === 'error') {
    return {
      accent: colors.primary,
      iconSource: images.alertError,
    };
  }
  return {
    accent: colors.primary,
    iconSource: images.alertWarning,
  };
}

function modalIconSource(variant: ModalVariant) {
  if (variant === 'success') {
    return images.alertSuccess;
  }
  if (variant === 'danger') {
    return images.alertError;
  }
  return images.alertWarning;
}

export function FeedbackHost() {
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState<ToastPayload | null>(null);
  const [modal, setModal] = useState<ModalPayload | null>(null);
  const toastAnim = useRef(new Animated.Value(0)).current;
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const unsubToast = subscribeToast(next => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }

      if (!next) {
        Animated.timing(toastAnim, {
          toValue: 0,
          duration: 160,
          useNativeDriver: true,
        }).start(() => setToast(null));
        return;
      }

      setToast(next);
      toastAnim.setValue(0);
      Animated.spring(toastAnim, {
        toValue: 1,
        useNativeDriver: true,
        tension: 90,
        friction: 12,
      }).start();

      timerRef.current = setTimeout(() => {
        Animated.timing(toastAnim, {
          toValue: 0,
          duration: 180,
          useNativeDriver: true,
        }).start(() => setToast(null));
      }, next.durationMs);
    });

    const unsubModal = subscribeModal(next => {
      setModal(next);
    });

    return () => {
      unsubToast();
      unsubModal();
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [toastAnim]);

  const dismissToast = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    Animated.timing(toastAnim, {
      toValue: 0,
      duration: 140,
      useNativeDriver: true,
    }).start(() => setToast(null));
  };

  const handleModalAction = (action: ModalAction) => {
    setModal(null);
    void action.onPress?.();
  };

  const handleBackdropDismiss = () => {
    if (!modal?.cancelable) {
      return;
    }
    const cancelAction = modal.actions.find(a => a.style === 'cancel');
    setModal(null);
    void cancelAction?.onPress?.();
  };

  const tone = toast ? toastTone(toast.variant) : null;

  return (
    <>
      {toast && tone ? (
        <Animated.View
          pointerEvents="box-none"
          style={[
            styles.toastWrap,
            {
              top: Math.max(insets.top, spacing.md) + spacing.xs,
              opacity: toastAnim,
              transform: [
                {
                  translateY: toastAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-18, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <Pressable
            accessibilityRole="alert"
            onPress={dismissToast}
            style={[styles.toastCard, shadows.medium]}
          >
            <View
              style={[styles.toastBar, { backgroundColor: tone.accent }]}
            />
            <Image
              source={tone.iconSource}
              style={styles.toastIconImage}
              resizeMode="cover"
            />
            <View style={styles.toastCopy}>
              {toast.title ? (
                <AppText variant="labelLarge" color={colors.textPrimary}>
                  {toast.title}
                </AppText>
              ) : null}
              <AppText variant="bodySmall" color={colors.textSecondary}>
                {toast.message}
              </AppText>
            </View>
          </Pressable>
        </Animated.View>
      ) : null}

      <Modal
        visible={Boolean(modal)}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={handleBackdropDismiss}
      >
        <Pressable
          style={styles.backdrop}
          onPress={handleBackdropDismiss}
        >
          <Pressable
            style={[styles.modalCard, shadows.medium]}
            onPress={e => e.stopPropagation()}
          >
            {modal ? (
              <>
                <View style={styles.modalHeader}>
                  <Image
                    source={modalIconSource(modal.variant)}
                    style={styles.modalIconImage}
                    resizeMode="cover"
                  />
                  <AppText
                    variant="headingSmall"
                    color={colors.textPrimary}
                    style={styles.modalTitle}
                  >
                    {modal.title}
                  </AppText>
                </View>

                <AppText
                  variant="bodyMedium"
                  color={colors.textSecondary}
                  style={styles.modalMessage}
                >
                  {modal.message}
                </AppText>

                <View style={styles.modalActions}>
                  {modal.actions.map((action, index) => {
                    const isCancel = action.style === 'cancel';
                    const isDestructive = action.style === 'destructive';
                    return (
                      <Pressable
                        key={`${action.label}-${index}`}
                        accessibilityRole="button"
                        onPress={() => handleModalAction(action)}
                        style={[
                          styles.actionButton,
                          isCancel
                            ? styles.actionCancel
                            : isDestructive
                              ? styles.actionDestructive
                              : styles.actionPrimary,
                        ]}
                      >
                        <AppText
                          variant="labelLarge"
                          color={
                            isCancel
                              ? colors.textPrimary
                              : colors.textOnPrimary
                          }
                        >
                          {action.label}
                        </AppText>
                      </Pressable>
                    );
                  })}
                </View>
              </>
            ) : null}
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  toastWrap: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    zIndex: 999,
  },
  toastCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.md,
    paddingRight: spacing.md,
    paddingLeft: 0,
    gap: spacing.sm,
    overflow: 'hidden',
  },
  toastBar: {
    width: 4,
    alignSelf: 'stretch',
  },
  toastIconImage: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginLeft: spacing.xs,
    overflow: 'hidden',
  },
  toastCopy: {
    flex: 1,
    gap: 2,
  },
  backdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  modalCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  modalIconImage: {
    width: 36,
    height: 36,
    borderRadius: 18,
    overflow: 'hidden',
  },
  modalTitle: {
    flex: 1,
  },
  modalMessage: {
    lineHeight: 22,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  actionButton: {
    flex: 1,
    minHeight: 44,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  actionPrimary: {
    backgroundColor: colors.primary,
  },
  actionDestructive: {
    backgroundColor: colors.primary,
  },
  actionCancel: {
    backgroundColor: colors.surfaceMuted,
  },
});
