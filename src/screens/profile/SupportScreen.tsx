import React from 'react';
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, GUTTER, radius, typography } from '../../constants';
import { Button, ListGroup, ListRow } from '../../components/ui';

const SUPPORT_EMAIL = 'support@mistakr.com';

export function SupportScreen() {
  const openMail = () =>
    Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('[미스테이커] 문의')}`);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <Text style={[typography.title2, { color: colors.text.primary }]}>무엇을 도와드릴까요?</Text>
        <Text style={[typography.callout, { color: colors.text.tertiary, marginTop: 6 }]}>
          버그 제보, 사례 추가 요청, 제휴 문의 모두 메일로 받고 있어요.{'\n'}
          보통 영업일 기준 2일 안에 답장드려요.
        </Text>
        <Button label="메일로 문의하기" onPress={openMail} style={{ marginTop: 20 }} />
      </View>

      <ListGroup title="연락처">
        <ListRow label="이메일" value={SUPPORT_EMAIL} onPress={openMail} />
        <ListRow label="웹사이트" value="mistakr.com" onPress={() => Linking.openURL('https://mistakr.com')} last />
      </ListGroup>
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
    padding: 20,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    marginBottom: 28,
  },
});
