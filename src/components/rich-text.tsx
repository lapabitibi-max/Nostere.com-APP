import { Fragment, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { Colors, Fonts, Spacing } from '@/constants/theme';
import { parseHtml, type Block, type Inline, type TableCell } from '@/lib/html';
import { openLink } from '@/lib/links';

import { AppText, textStyles } from './ui';

function InlineText({ inlines, baseStyle, color }: { inlines: Inline[]; baseStyle?: object; color?: string }) {
  return (
    <Text style={[textStyles.body, baseStyle, color ? { color } : null]}>
      {inlines.map((inline, index) => (
        <Text
          key={index}
          onPress={inline.href ? () => openLink(inline.href) : undefined}
          accessibilityRole={inline.href ? 'link' : undefined}
          style={[
            inline.bold && { fontFamily: Fonts.bodySemiBold },
            inline.italic && { fontStyle: 'italic' },
            inline.small && styles.small,
            inline.small && color ? { color } : null,
            inline.underline && { textDecorationLine: 'underline' },
            inline.href && styles.link,
          ]}>
          {inline.text}
        </Text>
      ))}
    </Text>
  );
}

/** Tableau HTML (guide des tailles) avec bascule po / cm si possible. */
export function HtmlTable({ rows }: { rows: TableCell[][] }) {
  // Détecte le format du guide des tailles : 2e ligne = unités alternées « po / cm ».
  const unitRow = rows[1]?.slice(1).map((c) => c.text.toLowerCase());
  const unitPair = unitRow && unitRow.length >= 2 && unitRow.length % 2 === 0
    ? [unitRow[0], unitRow[1]]
    : null;
  const isDualUnit = Boolean(
    unitPair &&
      unitPair[0] !== unitPair[1] &&
      unitRow!.every((u, i) => u === unitPair[i % 2]) &&
      rows[0].slice(1).every((c) => c.colSpan === 2),
  );
  const [unitIndex, setUnitIndex] = useState(1); // cm par défaut

  const display: TableCell[][] = useMemo(() => {
    if (!isDualUnit) return rows;
    const header = [rows[0][0], ...rows[0].slice(1).map((c) => ({ ...c, colSpan: 1 }))];
    const body = rows.slice(2).map((row) => [row[0], ...row.slice(1).filter((_, i) => i % 2 === unitIndex)]);
    return [header, ...body];
  }, [rows, isDualUnit, unitIndex]);

  const firstColWidth = 132;
  const cellWidth = 64;

  return (
    <View style={{ gap: Spacing.md }}>
      {isDualUnit && unitPair ? (
        <View style={styles.unitSwitch} accessibilityRole="radiogroup">
          {unitPair.map((unit, i) => (
            <Pressable
              key={unit}
              onPress={() => setUnitIndex(i)}
              accessibilityRole="radio"
              accessibilityState={{ selected: unitIndex === i }}
              style={[styles.unitButton, unitIndex === i && styles.unitButtonActive]}>
              <Text style={[styles.unitText, unitIndex === i && { color: Colors.paper }]}>{unit}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.table}>
          {display.map((row, r) => (
            <View key={r} style={[styles.tr, r === 0 && styles.thead]}>
              {row.map((cell, c) => (
                <View
                  key={c}
                  style={[
                    styles.td,
                    { width: c === 0 ? firstColWidth : cellWidth * cell.colSpan },
                    c === 0 && styles.firstCol,
                  ]}>
                  <Text
                    style={[
                      styles.tdText,
                      (r === 0 || cell.header) && styles.thText,
                      c === 0 && { textAlign: 'left' },
                    ]}>
                    {cell.text}
                  </Text>
                </View>
              ))}
            </View>
          ))}
        </View>
      </ScrollView>
      {isDualUnit ? (
        <AppText variant="caption">Glisse le tableau pour voir toutes les tailles.</AppText>
      ) : null}
    </View>
  );
}

export function BlockView({ block, color }: { block: Block; color?: string }) {
  switch (block.type) {
    case 'paragraph':
      return <InlineText inlines={block.inlines} color={color} />;
    case 'heading':
      return (
        <InlineText
          color={color}
          inlines={block.inlines}
          baseStyle={block.level <= 2 ? textStyles.h2 : { ...textStyles.h3, marginTop: Spacing.sm }}
        />
      );
    case 'quote':
      return (
        <View style={styles.quote}>
          <InlineText inlines={block.inlines} baseStyle={textStyles.serif} color={color} />
        </View>
      );
    case 'list':
      return (
        <View style={{ gap: Spacing.xs }}>
          {block.items.map((item, i) => (
            <View key={i} style={styles.li}>
              <Text style={[textStyles.body, styles.bullet, color ? { color } : null]}>{block.ordered ? `${i + 1}.` : '•'}</Text>
              <View style={{ flex: 1 }}>
                <InlineText inlines={item} color={color} />
              </View>
            </View>
          ))}
        </View>
      );
    case 'table':
      return <HtmlTable rows={block.rows} />;
    case 'divider':
      return <View style={styles.hr} />;
  }
}

export function Blocks({ blocks, style, color }: { blocks: Block[]; style?: StyleProp<ViewStyle>; color?: string }) {
  return (
    <View style={[{ gap: Spacing.md }, style]}>
      {blocks.map((block, i) => (
        <Fragment key={i}>
          <BlockView block={block} color={color} />
        </Fragment>
      ))}
    </View>
  );
}

/** Affiche du HTML Shopify en composants natifs. */
export function RichText({
  html,
  style,
  color,
}: {
  html: string | null | undefined;
  style?: StyleProp<ViewStyle>;
  color?: string;
}) {
  const blocks = useMemo(() => parseHtml(html), [html]);
  return <Blocks blocks={blocks} style={style} color={color} />;
}

const styles = StyleSheet.create({
  small: {
    fontSize: 11,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: Colors.muted,
    fontFamily: Fonts.label,
  },
  link: {
    textDecorationLine: 'underline',
    fontFamily: Fonts.bodyMedium,
  },
  li: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  bullet: {
    width: 16,
  },
  quote: {
    borderLeftWidth: 2,
    borderLeftColor: Colors.ink,
    paddingLeft: Spacing.lg,
  },
  hr: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.line,
    marginVertical: Spacing.sm,
  },
  table: {
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.line,
    backgroundColor: Colors.white,
  },
  tr: {
    flexDirection: 'row',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.line,
  },
  thead: {
    backgroundColor: Colors.sand,
  },
  td: {
    paddingVertical: 10,
    paddingHorizontal: 8,
    justifyContent: 'center',
    borderRightWidth: StyleSheet.hairlineWidth,
    borderRightColor: Colors.line,
  },
  firstCol: {
    backgroundColor: Colors.sand,
  },
  tdText: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.ink,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  thText: {
    fontFamily: Fonts.bodySemiBold,
  },
  unitSwitch: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: Colors.ink,
  },
  unitButton: {
    paddingVertical: 6,
    paddingHorizontal: Spacing.lg,
  },
  unitButtonActive: {
    backgroundColor: Colors.ink,
  },
  unitText: {
    fontFamily: Fonts.label,
    fontSize: 12,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: Colors.ink,
  },
});
