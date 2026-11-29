import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { INFO_PAGES } from '@/constants/config';
import { Colors, Fonts, MaxContentWidth, Spacing } from '@/constants/theme';
import { useShop } from '@/hooks/queries';
import { openLink } from '@/lib/links';

import { Logo } from './logo';

const CARD_LABELS: Record<string, string> = {
  VISA: 'Visa',
  MASTERCARD: 'Mastercard',
  AMERICAN_EXPRESS: 'Amex',
  DISCOVER: 'Discover',
  DINERS_CLUB: 'Diners Club',
  INTERAC: 'Interac',
};

/** Pied de page repris du site : liens, pages d'information, politiques, paiements. */
export function Footer() {
  const { data } = useShop();
  const shop = data?.shop;
  const policies = shop
    ? ([
        ['privacyPolicy', shop.privacyPolicy],
        ['refundPolicy', shop.refundPolicy],
        ['shippingPolicy', shop.shippingPolicy],
        ['termsOfService', shop.termsOfService],
      ] as const).filter(([, p]) => p)
    : [];

  return (
    <View style={styles.footer}>
      <View style={styles.inner}>
        <Logo size={22} color={Colors.cream} />
        {shop?.description ? <Text style={styles.description}>{shop.description}</Text> : null}

        <View style={styles.columns}>
          <View style={styles.column}>
            <Text style={styles.heading}>Boutique</Text>
            <FooterLink label="Tous les vêtements" onPress={() => router.push('/boutique')} />
            <FooterLink label="Rechercher" onPress={() => router.push('/recherche')} />
            <FooterLink label="Favoris" onPress={() => router.push('/favoris')} />
            {data?.footerMenu?.items
              .filter((item) => !/search/.test(item.url ?? ''))
              .map((item) => <FooterLink key={item.id} label={item.title} onPress={() => openLink(item.url)} />)}
          </View>
          <View style={styles.column}>
            <Text style={styles.heading}>NOSTERE</Text>
            {INFO_PAGES.map((page) => (
              <FooterLink
                key={page.handle}
                label={page.title}
                onPress={() => router.push(page.handle === 'contact' ? '/contact' : `/page/${page.handle}`)}
              />
            ))}
          </View>
        </View>

        {policies.length ? (
          <View style={styles.policies}>
            {policies.map(([key, policy]) => (
              <FooterLink key={key} label={policy!.title} small onPress={() => router.push(`/politique/${key}`)} />
            ))}
          </View>
        ) : null}

        {shop?.paymentSettings.acceptedCardBrands.length ? (
          <View style={styles.payments}>
            {Array.from(new Set([...shop.paymentSettings.acceptedCardBrands, 'INTERAC'])).map((brand) => (
              <View key={brand} style={styles.payment}>
                <Text style={styles.paymentText}>{CARD_LABELS[brand] ?? brand}</Text>
              </View>
            ))}
          </View>
        ) : null}

        <Text style={styles.copyright}>
          © {new Date().getFullYear()} {shop?.name ?? 'Nostere'} · Chambly, Québec
        </Text>
      </View>
    </View>
  );
}

function FooterLink({ label, onPress, small }: { label: string; onPress: () => void; small?: boolean }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="link" hitSlop={4}>
      <Text style={[styles.link, small && styles.linkSmall]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  footer: {
    backgroundColor: Colors.charcoal,
    marginTop: Spacing.xxxl,
  },
  inner: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    padding: Spacing.xl,
    paddingVertical: Spacing.xxxl,
    gap: Spacing.xl,
  },
  description: {
    fontFamily: Fonts.body,
    fontSize: 14,
    lineHeight: 21,
    color: '#B9B2A7',
    maxWidth: 460,
  },
  columns: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xxl,
  },
  column: {
    minWidth: 140,
    flex: 1,
    gap: Spacing.md,
  },
  heading: {
    fontFamily: Fonts.label,
    fontSize: 11,
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: '#8F887E',
    marginBottom: Spacing.xs,
  },
  link: {
    fontFamily: Fonts.body,
    fontSize: 14,
    color: Colors.cream,
  },
  linkSmall: {
    fontSize: 12.5,
    color: '#B9B2A7',
    textDecorationLine: 'underline',
  },
  policies: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.lg,
  },
  payments: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  payment: {
    borderWidth: 1,
    borderColor: '#4A4741',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
  },
  paymentText: {
    fontFamily: Fonts.label,
    fontSize: 10.5,
    letterSpacing: 0.8,
    color: '#CFC8BC',
  },
  copyright: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: '#8F887E',
  },
});
