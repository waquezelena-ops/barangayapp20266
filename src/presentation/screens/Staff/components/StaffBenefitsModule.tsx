import { View, Text, StyleSheet, TouchableOpacity, FlatList } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { CheckCircle, XCircle, Gift } from 'lucide-react-native';

interface StaffBenefitsModuleProps {
  benefitApplications: any[];
  handleUpdateBenefitStatus: (id: string, status: string) => void;
}

export const StaffBenefitsModule: React.FC<StaffBenefitsModuleProps> = ({
  benefitApplications,
  handleUpdateBenefitStatus
}) => {
  return (
    <FlatList
      data={benefitApplications}
      keyExtractor={item => item.id}
      renderItem={({ item, index }: any) => (
        <Animatable.View animation="fadeInUp" duration={800} delay={index * 50} style={styles.taskCard}>
          <View style={styles.cardInfo}>
            <View style={[styles.iconBgBlue, { backgroundColor: '#f0f9ff' }]}>
              <Gift size={20} color="#0369a1" />
            </View>
            <View style={styles.meta}>
              <Text style={styles.taskName}>{item.benefit_programs?.name || 'Benefit'}</Text>
              <Text style={styles.taskSub}>Resident: {item.profiles?.fullname || 'Resident'}</Text>
              <View style={[styles.stockBadge, item.status === 'Approved' ? styles.stockOk : item.status === 'Rejected' ? styles.stockLow : { backgroundColor: '#f0f9ff' }]}>
                <Text style={[styles.stockText, item.status === 'Approved' ? styles.textSuccess : item.status === 'Rejected' ? styles.textError : { color: '#0369a1' }]}>
                  {item.status.toUpperCase()}
                </Text>
              </View>
            </View>
          </View>
          {item.status === 'Applied' && (
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <TouchableOpacity 
                style={[styles.verifyActionBtn, { backgroundColor: '#006c49' }]}
                onPress={() => handleUpdateBenefitStatus(item.id, 'Approved')}
              >
                <CheckCircle size={14} color="#fff" />
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.verifyActionBtn, { backgroundColor: '#ba1a1a' }]}
                onPress={() => handleUpdateBenefitStatus(item.id, 'Rejected')}
              >
                <XCircle size={14} color="#fff" />
              </TouchableOpacity>
            </View>
          )}
        </Animatable.View>
      )}
      ListEmptyComponent={<Text style={styles.emptyText}>No benefit applications found.</Text>}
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
  stockBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, alignSelf: 'flex-start', marginTop: 4 },
  stockOk: { backgroundColor: '#e6f4ea' },
  stockLow: { backgroundColor: '#fdecea' },
  stockText: { fontSize: 9, fontWeight: '800' },
  textSuccess: { color: '#006c49' },
  textError: { color: '#ba1a1a' },
  verifyActionBtn: { backgroundColor: '#1e3a8a', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  emptyText: { color: '#757682', fontSize: 14, fontWeight: '500', marginTop: 12, textAlign: 'center' },
});
