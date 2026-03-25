import { View, Text, StyleSheet, TouchableOpacity, FlatList } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { Scale, Search } from 'lucide-react-native';

interface StaffLuponModuleProps {
  complaints: any[];
  setSelectedComplaint: (complaint: any) => void;
}

export const StaffLuponModule: React.FC<StaffLuponModuleProps> = ({
  complaints,
  setSelectedComplaint
}) => {
  return (
    <FlatList
      data={complaints.filter(c => c.status !== 'resolved')}
      keyExtractor={item => item.id}
      renderItem={({ item, index }: any) => (
        <Animatable.View animation="fadeInUp" duration={800} delay={index * 50}>
          <TouchableOpacity 
            style={styles.taskCard} 
            onPress={() => {
              setSelectedComplaint(item);
            }}
          >
            <View style={styles.cardInfo}>
              <View style={[styles.iconBgBlue, { backgroundColor: '#fff1f2' }]}>
                <Scale size={20}  color="#ba1a1a" />
              </View>
              <View style={styles.meta}>
                <Text style={styles.taskName}>{item.nature_of_complaint}</Text>
                <Text style={styles.taskSub}>vs. {item.respondent_name} • {item.status?.replace('_', ' ')}</Text>
              </View>
            </View>
            <View style={styles.chevronBox}>
               <Search size={16}  color="#757682" />
            </View>
          </TouchableOpacity>
        </Animatable.View>
      )}
      ListEmptyComponent={<Text style={styles.emptyText}>No active complaints.</Text>}
      contentContainerStyle={styles.listContent}
    />
  );
};

const styles = StyleSheet.create({
  listContent: { padding: 20 },
  taskCard: { backgroundColor: '#fff', padding: 16, borderRadius: 24, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.03, shadowRadius: 15, elevation: 1 },
  cardInfo: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  iconBgBlue: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#f0f7ff', justifyContent: 'center', alignItems: 'center' },
  meta: { marginLeft: 16 },
  taskName: { fontSize: 15, fontWeight: '700', color: '#191c1e' },
  taskSub: { fontSize: 11, color: '#757682', marginTop: 2 },
  chevronBox: { padding: 8, backgroundColor: '#f8f9fb', borderRadius: 10 },
  emptyText: { color: '#757682', fontSize: 14, fontWeight: '500', marginTop: 12, textAlign: 'center' },
});
