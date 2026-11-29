import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors, Fonts, Spacing } from '@/constants/theme';

type Toast = {
  id: number;
  message: string;
  tone: 'default' | 'error';
  action?: { label: string; onPress: () => void };
};

type ToastContextValue = {
  show: (message: string, options?: { tone?: Toast['tone']; action?: Toast['action'] }) => void;
};

const ToastContext = createContext<ToastContextValue>({ show: () => undefined });

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null);
  const [opacity] = useState(() => new Animated.Value(0));
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const insets = useSafeAreaInsets();

  const hide = useCallback(() => {
    Animated.timing(opacity, { toValue: 0, duration: 180, useNativeDriver: true }).start(() => setToast(null));
  }, [opacity]);

  const show = useCallback<ToastContextValue['show']>(
    (message, options) => {
      if (timer.current) clearTimeout(timer.current);
      setToast({ id: Date.now(), message, tone: options?.tone ?? 'default', action: options?.action });
      Animated.timing(opacity, { toValue: 1, duration: 180, useNativeDriver: true }).start();
      timer.current = setTimeout(hide, 3200);
    },
    [hide, opacity],
  );

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const value = useMemo(() => ({ show }), [show]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toast && (
        <Animated.View
          pointerEvents="box-none"
          style={[styles.wrapper, { top: insets.top + Spacing.sm, opacity }]}>
          <View style={[styles.toast, toast.tone === 'error' && styles.error]} accessibilityLiveRegion="polite">
            <Text style={styles.text}>{toast.message}</Text>
            {toast.action && (
              <Pressable
                hitSlop={8}
                onPress={() => {
                  toast.action?.onPress();
                  hide();
                }}>
                <Text style={styles.action}>{toast.action.label}</Text>
              </Pressable>
            )}
          </View>
        </Animated.View>
      )}
    </ToastContext.Provider>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: Spacing.lg,
    right: Spacing.lg,
    alignItems: 'center',
    zIndex: 1000,
  },
  toast: {
    maxWidth: 520,
    width: '100%',
    backgroundColor: Colors.ink,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  error: {
    backgroundColor: Colors.error,
  },
  text: {
    flex: 1,
    color: Colors.paper,
    fontFamily: Fonts.bodyMedium,
    fontSize: 14,
  },
  action: {
    color: Colors.cream,
    fontFamily: Fonts.label,
    fontSize: 12,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    textDecorationLine: 'underline',
  },
});
