import { View, Text, StyleSheet, TouchableOpacity, FlatList } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { CheckCircle, Trash, ShoppingBag } from 'lucide-react-native';

interface StaffMarketModuleProps {
  marketplaceListings: any[];
  handleUpdateListingStatus: (id: string, status: string) => void;
  handleDeleteListing: (id: string) => void;
}

export const StaffMarketModule: React.FC<StaffMarketModuleProps> = ({
  marketplaceListings,
  handleUpdateListingStatus,
  handleDeleteListing
}) => {
  return (
    <FlatList
      data={marketplaceListings}
      keyExtractor={item => item.id}
      renderItem={({ item, index }: any) => (
        <Animatable.View animation="fadeInUp" duration={800} delay={index * 50} style={styles.taskCard}>
          <View style={styles.cardInfo}>
            <View style={[styles.iconBgBlue, { backgroundColor: '#fff7e6' }]}>
              <ShoppingBag size={20}  color="#fa8c16" />
            </View>
            <View style={styles.meta}>
              <Text style={styles.taskName}>{item.title}</Text>
              <Text style={styles.taskSub}>By {item.profiles?.fullname || 'Resident'} • ₱{item.price}</Text>
              <View style={[styles.stockBadge, item.status === 'active' ? styles.stockOk : styles.stockLow]}>
                 <Text style={styles.stockText}>{item.status.toUpperCase()}</Text>
              </View>
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {item.status === 'pending' && (
              <TouchableOpacity 
                style={[styles.verifyActionBtn, { backgroundColor: '#006c49' }]} 
                onPress={() => handleUpdateListingStatus(item.id, 'active')}
              >
                <CheckCircle size={14} color="#fff" />
              </TouchableOpacity>
            )}
            <TouchableOpacity 
              style={[styles.verifyActionBtn, { backgroundColor: '#ba1a1a' }]} 
              onPress={() => handleDeleteListing(item.id)}
            >
              <Trash size={14} color="#fff" />
            </TouchableOpacity>
          </View>
        </Animatable.View>
      )}
      ListEmptyComponent={<Text style={styles.emptyText}>No marketplace listings found.</Text>}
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
  verifyActionBtn: { backgroundColor: '#1e3a8a', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  emptyText: { color: '#757682', fontSize: 14, fontWeight: '500', marginTop: 12, textAlign: 'center' },
});
