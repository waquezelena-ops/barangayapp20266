import { View, Text, StyleSheet, TouchableOpacity, FlatList } from 'react-native';
import * as Animatable from 'react-native-animatable';

interface StaffVerificationsModuleProps {
  pendingVerifications: any[];
  setSelectedResident: (resident: any) => void;
}

export const StaffVerificationsModule: React.FC<StaffVerificationsModuleProps> = ({
  pendingVerifications,
  setSelectedResident
}) => {
  return (
    <FlatList
      data={pendingVerifications}
      keyExtractor={item => item.id}
      renderItem={({ item, index }: any) => (
        <Animatable.View animation="fadeInUp" duration={800} delay={index * 50} style={styles.taskCard}>
          <View style={styles.cardInfo}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{item.fullName?.charAt(0) || item.fullname?.charAt(0) || '?'}</Text>
            </View>
            <View style={styles.meta}>
              <Text style={styles.taskName}>{item.fullName || item.fullname}</Text>
              <Text style={styles.taskSub}>{item.brgyid || 'RES-001'} • Needs Profile Check</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.verifyActionBtn} onPress={() => setSelectedResident(item)}>
             <Text style={styles.verifyActionText}>VERIFY</Text>
          </TouchableOpacity>
        </Animatable.View>
      )}
      ListEmptyComponent={<Text style={styles.emptyText}>No pending verifications.</Text>}
      contentContainerStyle={styles.listContent}
    />
  );
};

const styles = StyleSheet.create({
  listContent: { padding: 20 },
  taskCard: { backgroundColor: '#fff', padding: 16, borderRadius: 24, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.03, shadowRadius: 15, elevation: 1 },
  cardInfo: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#edeef0', justifyContent: 'center', alignItems: 'center' },
  avatarText: { fontSize: 18, fontWeight: '700', color: '#1e3a8a' },
  meta: { marginLeft: 16 },
  taskName: { fontSize: 15, fontWeight: '700', color: '#191c1e' },
  taskSub: { fontSize: 11, color: '#757682', marginTop: 2 },
  verifyActionBtn: { backgroundColor: '#1e3a8a', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 10 },
  verifyActionText: { color: '#fff', fontSize: 10, fontWeight: '800' },
  emptyText: { color: '#757682', fontSize: 14, fontWeight: '500', marginTop: 12, textAlign: 'center' },
});
