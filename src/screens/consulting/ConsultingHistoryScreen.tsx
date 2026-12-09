import React, { useEffect } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { colors, GUTTER } from '../../constants';
import { useConsultingStore } from '../../store/consultingStore';
import { SessionCard } from '@components/consulting/SessionCard';
import { EmptyState } from '../../components/ui';
import type { ConsultingStackParamList } from '../../navigation/types';

type NavigationProp = NativeStackNavigationProp<ConsultingStackParamList>;

export function ConsultingHistoryScreen() {
  const navigation = useNavigation<NavigationProp>();
  const sessions = useConsultingStore(state => state.sessions);
  const fetchSessions = useConsultingStore(state => state.fetchSessions);

  useEffect(() => {
    fetchSessions().catch(() => {});
  }, [fetchSessions]);

  return (
    <View style={styles.container}>
      <FlatList
        data={sessions}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <SessionCard
            session={item}
            onPress={() => navigation.navigate('ConsultingResult', { sessionId: item.id })}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            compact
            title="아직 진단 기록이 없어요"
            message="첫 진단을 시작해보세요"
            actionLabel="진단 시작하기"
            onAction={() => navigation.navigate('IdeaInput', {})}
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  list: {
    padding: GUTTER,
    gap: 8,
  },
});
