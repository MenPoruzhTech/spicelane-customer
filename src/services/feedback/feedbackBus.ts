export type ToastVariant = 'success' | 'error' | 'info' | 'warning';

export type ToastPayload = {
  id: number;
  title?: string;
  message: string;
  variant: ToastVariant;
  durationMs: number;
};

export type ModalActionStyle = 'primary' | 'destructive' | 'cancel';

export type ModalAction = {
  label: string;
  style?: ModalActionStyle;
  onPress?: () => void | Promise<void>;
};

export type ModalVariant = 'default' | 'danger' | 'info' | 'success';

export type ModalPayload = {
  id: number;
  title: string;
  message: string;
  variant: ModalVariant;
  actions: ModalAction[];
  cancelable: boolean;
};

type ToastListener = (toast: ToastPayload | null) => void;
type ModalListener = (modal: ModalPayload | null) => void;

const toastListeners = new Set<ToastListener>();
const modalListeners = new Set<ModalListener>();

let nextId = 1;

export function subscribeToast(listener: ToastListener): () => void {
  toastListeners.add(listener);
  return () => {
    toastListeners.delete(listener);
  };
}

export function subscribeModal(listener: ModalListener): () => void {
  modalListeners.add(listener);
  return () => {
    modalListeners.delete(listener);
  };
}

export function showToast(options: {
  message: string;
  title?: string;
  variant?: ToastVariant;
  durationMs?: number;
}): void {
  const payload: ToastPayload = {
    id: nextId++,
    title: options.title,
    message: options.message,
    variant: options.variant ?? 'info',
    durationMs: options.durationMs ?? 3200,
  };
  toastListeners.forEach(listener => listener(payload));
}

export function hideToast(): void {
  toastListeners.forEach(listener => listener(null));
}

export function showModal(options: {
  title: string;
  message: string;
  variant?: ModalVariant;
  actions: ModalAction[];
  cancelable?: boolean;
}): void {
  const payload: ModalPayload = {
    id: nextId++,
    title: options.title,
    message: options.message,
    variant: options.variant ?? 'default',
    actions: options.actions,
    cancelable: options.cancelable ?? true,
  };
  modalListeners.forEach(listener => listener(payload));
}

export function hideModal(): void {
  modalListeners.forEach(listener => listener(null));
}

export function confirmModal(options: {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: ModalVariant;
  destructive?: boolean;
  cancelable?: boolean;
}): Promise<boolean> {
  return new Promise(resolve => {
    let settled = false;
    const finish = (value: boolean) => {
      if (settled) {
        return;
      }
      settled = true;
      resolve(value);
    };

    showModal({
      title: options.title,
      message: options.message,
      variant: options.variant ?? (options.destructive ? 'danger' : 'default'),
      cancelable: options.cancelable ?? true,
      actions: [
        {
          label: options.cancelLabel ?? 'Cancel',
          style: 'cancel',
          onPress: () => finish(false),
        },
        {
          label: options.confirmLabel ?? 'Continue',
          style: options.destructive ? 'destructive' : 'primary',
          onPress: () => finish(true),
        },
      ],
    });
  });
}
