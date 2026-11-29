import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps, ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  type PressableProps,
  type StyleProp,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import { Colors, Fonts, MaxContentWidth, Spacing } from '@/constants/theme';

/* ------------------------------------------------------------------ */
/* Texte                                                              */
/* ------------------------------------------------------------------ */

type Variant =
  | 'display'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'eyebrow'
  | 'body'
  | 'bodyMedium'
  | 'small'
  | 'caption'
  | 'label'
  | 'serif'
  | 'price';

export function AppText({
  variant = 'body',
  color,
  center,
  style,
  ...props
}: TextProps & { variant?: Variant; color?: string; center?: boolean }) {
  return (
    <Text
      {...props}
      style={[textStyles[variant], color ? { color } : null, center ? { textAlign: 'center' } : null, style]}
    />
  );
}

export const textStyles = StyleSheet.create({
  display: {
    fontFamily: Fonts.display,
    fontSize: 34,
    lineHeight: 38,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    color: Colors.ink,
  },
  h1: {
    fontFamily: Fonts.display,
    fontSize: 26,
    lineHeight: 31,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    color: Colors.ink,
  },
  h2: {
    fontFamily: Fonts.heading,
    fontSize: 19,
    lineHeight: 24,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: Colors.ink,
  },
  h3: {
    fontFamily: Fonts.heading,
    fontSize: 15,
    lineHeight: 20,
    letterSpacing: 0.4,
    color: Colors.ink,
  },
  eyebrow: {
    fontFamily: Fonts.label,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 2.2,
    textTransform: 'uppercase',
    color: Colors.muted,
  },
  body: {
    fontFamily: Fonts.body,
    fontSize: 15,
    lineHeight: 23,
    color: Colors.ink,
  },
  bodyMedium: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 15,
    lineHeight: 22,
    color: Colors.ink,
  },
  small: {
    fontFamily: Fonts.body,
    fontSize: 13,
    lineHeight: 19,
    color: Colors.muted,
  },
  caption: {
    fontFamily: Fonts.body,
    fontSize: 11.5,
    lineHeight: 16,
    color: Colors.muted,
  },
  label: {
    fontFamily: Fonts.label,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: Colors.ink,
  },
  serif: {
    fontFamily: Fonts.serifItalic,
    fontSize: 24,
    lineHeight: 30,
    color: Colors.ink,
  },
  price: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.ink,
    fontVariant: ['tabular-nums'],
  },
});

/* ------------------------------------------------------------------ */
/* Boutons                                                            */
/* ------------------------------------------------------------------ */

type ButtonProps = Omit<PressableProps, 'style' | 'children'> & {
  title: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'outlineLight' | 'ghost' | 'light';
  loading?: boolean;
  icon?: ComponentProps<typeof Ionicons>['name'];
  style?: StyleProp<ViewStyle>;
  compact?: boolean;
};

export function Button({
  title,
  variant = 'primary',
  loading,
  disabled,
  icon,
  style,
  compact,
  ...props
}: ButtonProps) {
  const palette = buttonPalette[variant];
  const isDisabled = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!isDisabled, busy: !!loading }}
      disabled={isDisabled}
      {...props}
      style={({ pressed }) => [
        styles.button,
        compact && styles.buttonCompact,
        { backgroundColor: palette.bg, borderColor: palette.border },
        pressed && { opacity: 0.85 },
        isDisabled && !loading && styles.buttonDisabled,
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={palette.fg} />
      ) : (
        <View style={styles.buttonContent}>
          {icon && <Ionicons name={icon} size={16} color={palette.fg} />}
          <Text style={[styles.buttonText, { color: palette.fg }]} numberOfLines={1}>
            {title}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const buttonPalette = {
  primary: { bg: Colors.ink, fg: Colors.paper, border: Colors.ink },
  secondary: { bg: Colors.cream, fg: Colors.ink, border: Colors.cream },
  outline: { bg: 'transparent', fg: Colors.ink, border: Colors.ink },
  outlineLight: { bg: 'transparent', fg: Colors.paper, border: Colors.paper },
  ghost: { bg: 'transparent', fg: Colors.ink, border: 'transparent' },
  light: { bg: Colors.paper, fg: Colors.ink, border: Colors.paper },
} as const;

export function IconButton({
  name,
  onPress,
  label,
  size = 22,
  color = Colors.ink,
  badge,
  style,
}: {
  name: ComponentProps<typeof Ionicons>['name'];
  onPress?: () => void;
  label: string;
  size?: number;
  color?: string;
  badge?: number;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      onPress={onPress}
      style={({ pressed }) => [styles.iconButton, pressed && { opacity: 0.6 }, style]}>
      <Ionicons name={name} size={size} color={color} />
      {badge ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{badge > 99 ? '99+' : badge}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

/* ------------------------------------------------------------------ */
/* Mise en page                                                       */
/* ------------------------------------------------------------------ */

/** Centre le contenu et limite sa largeur sur grand écran. */
export function Container({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.container, style]}>{children}</View>;
}

export function Divider({ style }: { style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.divider, style]} />;
}

export function SectionHeader({
  eyebrow,
  title,
  action,
  onAction,
  style,
}: {
  eyebrow?: string;
  title: string;
  action?: string;
  onAction?: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.sectionHeader, style]}>
      <View style={{ flex: 1, gap: Spacing.xs }}>
        {eyebrow ? <AppText variant="eyebrow">{eyebrow}</AppText> : null}
        <AppText variant="h2">{title}</AppText>
      </View>
      {action && onAction ? (
        <Pressable onPress={onAction} hitSlop={8} accessibilityRole="link">
          <Text style={styles.sectionAction}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function LoadingView({ label, style }: { label?: string; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.centered, style]}>
      <ActivityIndicator color={Colors.ink} />
      {label ? <AppText variant="small">{label}</AppText> : null}
    </View>
  );
}

export function ErrorView({
  error,
  onRetry,
  style,
}: {
  error: unknown;
  onRetry?: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  const message = error instanceof Error ? error.message : 'Une erreur est survenue.';
  return (
    <View style={[styles.centered, style]}>
      <Ionicons name="cloud-offline-outline" size={32} color={Colors.muted} />
      <AppText variant="bodyMedium" center>
        Oups, la boutique est injoignable.
      </AppText>
      <AppText variant="small" center>
        {message}
      </AppText>
      {onRetry ? <Button title="Réessayer" variant="outline" onPress={onRetry} compact /> : null}
    </View>
  );
}

export function EmptyState({
  icon,
  title,
  message,
  action,
  onAction,
  style,
}: {
  icon: ComponentProps<typeof Ionicons>['name'];
  title: string;
  message?: string;
  action?: string;
  onAction?: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.centered, { paddingVertical: Spacing.xxxl }, style]}>
      <Ionicons name={icon} size={36} color={Colors.ink} />
      <AppText variant="h2" center>
        {title}
      </AppText>
      {message ? (
        <AppText variant="small" center style={{ maxWidth: 320 }}>
          {message}
        </AppText>
      ) : null}
      {action && onAction ? <Button title={action} onPress={onAction} style={{ marginTop: Spacing.sm }} /> : null}
    </View>
  );
}

export function Badge({ label, tone = 'dark', style }: { label: string; tone?: 'dark' | 'light' | 'accent'; style?: StyleProp<ViewStyle> }) {
  const bg = tone === 'dark' ? Colors.ink : tone === 'accent' ? Colors.accent : Colors.paper;
  const fg = tone === 'light' ? Colors.ink : Colors.paper;
  return (
    <View style={[styles.tag, { backgroundColor: bg }, style]}>
      <Text style={[styles.tagText, { color: fg }]}>{label}</Text>
    </View>
  );
}

export const linkTextStyle: TextStyle = {
  textDecorationLine: 'underline',
  color: Colors.ink,
};

const styles = StyleSheet.create({
  button: {
    minHeight: 52,
    paddingHorizontal: Spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  buttonCompact: {
    minHeight: 40,
    paddingHorizontal: Spacing.lg,
  },
  buttonDisabled: {
    opacity: 0.4,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  buttonText: {
    fontFamily: Fonts.label,
    fontSize: 13,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
  },
  iconButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: 3,
    right: 1,
    minWidth: 17,
    height: 17,
    borderRadius: 9,
    paddingHorizontal: 4,
    backgroundColor: Colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: Colors.paper,
  },
  badgeText: {
    color: Colors.paper,
    fontFamily: Fonts.bodySemiBold,
    fontSize: 9.5,
    lineHeight: 12,
  },
  container: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.line,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  sectionAction: {
    fontFamily: Fonts.label,
    fontSize: 12,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: Colors.ink,
    textDecorationLine: 'underline',
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
    padding: Spacing.xl,
  },
  tag: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    alignSelf: 'flex-start',
  },
  tagText: {
    fontFamily: Fonts.label,
    fontSize: 10,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
});
