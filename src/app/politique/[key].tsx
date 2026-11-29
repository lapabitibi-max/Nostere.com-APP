import { useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';

import { AppHeader } from '@/components/header';
import { RichText } from '@/components/rich-text';
import { AppText, Container, EmptyState, ErrorView, LoadingView } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { usePolicy } from '@/hooks/queries';
import type { PolicyKey } from '@/lib/shopify/api';

const KEYS: PolicyKey[] = ['privacyPolicy', 'refundPolicy', 'shippingPolicy', 'termsOfService'];

/** Politiques de la boutique (confidentialité, remboursement…), lues dans Shopify. */
export default function PolicyScreen() {
  const { key } = useLocalSearchParams<{ key: string }>();
  const policyKey = KEYS.includes(key as PolicyKey) ? (key as PolicyKey) : undefined;
  const { data, isLoading, isError, error, refetch } = usePolicy(policyKey);

  return (
    <View style={styles.screen}>
      <AppHeader back />
      {isLoading ? (
        <LoadingView />
      ) : isError ? (
        <ErrorView error={error} onRetry={() => refetch()} />
      ) : !data ? (
        <EmptyState icon="document-text-outline" title="Politique introuvable" />
      ) : (
        <ScrollView>
          <Container style={styles.content}>
            <AppText variant="h1" accessibilityRole="header">
              {data.title}
            </AppText>
            <RichText html={data.body} style={{ marginTop: Spacing.md }} />
          </Container>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.paper,
  },
  content: {
    padding: Spacing.lg,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.sm,
    maxWidth: 760,
  },
});
