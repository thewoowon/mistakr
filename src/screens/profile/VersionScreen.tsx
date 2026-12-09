import React from 'react';
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { APP_VERSION, colors, GUTTER, typography } from '../../constants';
import { ListGroup, ListRow } from '../../components/ui';
import { LogoIcon } from '@components/Icons';

export function VersionScreen() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <LogoIcon width={120} height={70} />
        <Text style={[typography.callout, { color: colors.text.secondary, marginTop: 16 }]}>
          실패에서 배우는 스타트업 아카이브
        </Text>
        <Text style={[typography.numberM, { color: colors.text.primary, marginTop: 8 }]}>
          v{APP_VERSION}
        </Text>
      </View>

      <ListGroup>
        <ListRow
          label="개인정보 처리방침"
          onPress={() => Linking.openURL('https://mistakr.com/privacy')}
          last
        />
      </ListGroup>

      <Text style={[typography.caption, styles.copyright]}>© mistakr</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: GUTTER,
    paddingBottom: 40,
  },
  hero: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  copyright: {
    color: colors.text.tertiary,
    textAlign: 'center',
    marginTop: 8,
  },
});
