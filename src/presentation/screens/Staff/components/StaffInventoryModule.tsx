import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, FlatList, KeyboardAvoidingView, Platform } from 'react-native';
import { BlurView } from 'expo-blur';
import * as Animatable from 'react-native-animatable';
import { Search, AlertTriangle, Minus, Plus } from 'lucide-react-native';

interface StaffInventoryModuleProps {
  inventorySearch: string;
  setInventorySearch: (val: string) => void;
  inventoryCategory: string;
  setInventoryCategory: (val: string) => void;
  filteredInventory: any[];
  lowStockItems: any[];
  handleRestock: (id: string, current: number) => void;
  handleStockAdjust: (id: string, current: number, delta: number) => void;
}

const categories = ['All', 'Medicines', 'Equipment', 'PPE', 'Vaccines'];

export const StaffInventoryModule: React.FC<StaffInventoryModuleProps> = ({
  inventorySearch,
  setInventorySearch,
  inventoryCategory,
  setInventoryCategory,
  filteredInventory,
  lowStockItems,
  handleRestock,
  handleStockAdjust
}) => {
  return (
    <View style={{ flex: 1 }}>
      <View style={styles.inventoryFilters}>
        <BlurView intensity={80} style={StyleSheet.absoluteFill} tint="light" />
        <View style={styles.searchContainer}>
          <Search size={18} color="#757682" />
          <TextInput 
            style={styles.searchInput} 
            placeholder="Search supplies..." 
            value={inventorySearch}
            onChangeText={setInventorySearch}
          />
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll}>
          {categories.map(cat => (
            <TouchableOpacity 
              key={cat} 
              style={[styles.catChip, inventoryCategory === cat && styles.catChipActive]}
              onPress={() => setInventoryCategory(cat)}
            >
              <Text style={[styles.catText, inventoryCategory === cat && styles.catTextActive]}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <FlatList
          data={filteredInventory}
          keyExtractor={item => item.id}
          keyboardShouldPersistTaps="handled"
          ListHeaderComponent={() => (
            <>
              {lowStockItems.length > 0 && (
                <View style={styles.alertsSection}>
                  <Animatable.Text animation="fadeInLeft" duration={800} style={styles.sectionTitle}>CRITICAL ALERTS</Animatable.Text>
                  <View style={styles.alertsGrid}>
                    {lowStockItems.slice(0, 2).map((item: any, idx) => (
                      <Animatable.View key={item.id} animation="shake" duration={800} delay={idx * 100} style={styles.alertCard}>
                        <View style={styles.alertIconBg}>
                          <AlertTriangle size={18} color="#ba1a1a" />
                        </View>
                        <View style={{ flex: 1, marginLeft: 10 }}>
                          <Text style={styles.alertName} numberOfLines={1}>{item.item_name}</Text>
                          <Text style={styles.alertSub}>{item.quantity} remaining</Text>
                        </View>
                        <TouchableOpacity style={styles.restockBtn} onPress={() => handleRestock(item.id, item.quantity)}>
                          <Text style={styles.restockText}>RESTOCK</Text>
                        </TouchableOpacity>
                      </Animatable.View>
                    ))}
                  </View>
                </View>
              )}
              <Animatable.Text animation="fadeInLeft" duration={800} style={[styles.sectionTitle, { marginTop: 20 }]}>MAIN INVENTORY</Animatable.Text>
            </>
          )}
          renderItem={({ item, index }: any) => (
            <Animatable.View animation="fadeInUp" duration={800} delay={index * 50} style={styles.taskCard}>
              <View style={[styles.invIndicator, { backgroundColor: item.quantity < (item.min_stock_level || 20) ? '#ba1a1a' : '#006c49' }]} />
              <View style={styles.cardInfo}>
                <View style={styles.meta}>
                  <Text style={styles.taskName}>{item.item_name}</Text>
                  <Text style={styles.taskSub}>{item.category || 'Supplies'} • {item.quantity} units</Text>
                </View>
              </View>
              <View style={styles.stockActions}>
                <TouchableOpacity style={styles.stockBtn} onPress={() => handleStockAdjust(item.id, item.quantity, -1)}>
                  <Minus size={14} color="#1e3a8a" />
                </TouchableOpacity>
                <TouchableOpacity style={styles.stockBtn} onPress={() => handleStockAdjust(item.id, item.quantity, 1)}>
                  <Plus size={14} color="#1e3a8a" />
                </TouchableOpacity>
              </View>
            </Animatable.View>
          )}
          contentContainerStyle={styles.listContent}
        />
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  inventoryFilters: { 
    padding: 20, 
    backgroundColor: 'rgba(255,255,255,0.7)', 
    borderBottomWidth: 1, 
    borderBottomColor: 'rgba(0,0,0,0.05)',
    height: 110
  },
  searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.05)', borderRadius: 14, paddingHorizontal: 16, height: 48 },
  searchInput: { flex: 1, marginLeft: 10, fontSize: 14, color: '#191c1e', fontWeight: '600' },
  catScroll: { marginTop: 12 },
  catChip: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 100, backgroundColor: 'rgba(0,0,0,0.05)', marginRight: 10 },
  catChipActive: { backgroundColor: '#1e3a8a' },
  catText: { fontSize: 12, fontWeight: '700', color: '#757682' },
  catTextActive: { color: '#fff' },
  listContent: { padding: 20 },
  sectionTitle: { fontSize: 10, fontWeight: '900', color: '#757682', letterSpacing: 1.5, marginBottom: 12 },
  alertsSection: { marginTop: 10 },
  alertsGrid: { gap: 10 },
  alertCard: { backgroundColor: '#ffdad6', padding: 12, borderRadius: 16, flexDirection: 'row', alignItems: 'center', borderLeftWidth: 4, borderLeftColor: '#ba1a1a' },
  alertIconBg: { width: 32, height: 32, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.4)', justifyContent: 'center', alignItems: 'center' },
  alertName: { fontSize: 14, fontWeight: '700', color: '#410002' },
  alertSub: { fontSize: 10, color: '#ba1a1a', fontWeight: '700', marginTop: 1 },
  restockBtn: { backgroundColor: '#fff', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  restockText: { fontSize: 9, fontWeight: '900', color: '#ba1a1a' },
  taskCard: { backgroundColor: '#fff', padding: 16, borderRadius: 24, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.03, shadowRadius: 15, elevation: 1 },
  cardInfo: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  meta: { marginLeft: 16 },
  taskName: { fontSize: 15, fontWeight: '700', color: '#191c1e' },
  taskSub: { fontSize: 11, color: '#757682', marginTop: 2 },
  invIndicator: { width: 4, height: 32, borderRadius: 2, marginRight: 12 },
  stockActions: { flexDirection: 'row', gap: 6 },
  stockBtn: { width: 32, height: 32, borderRadius: 8, backgroundColor: '#f0f3ff', justifyContent: 'center', alignItems: 'center' },
});
