import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, FlatList, Dimensions } from 'react-native';
import { ChevronDown, MapPin, Check } from 'lucide-react-native';

const { height } = Dimensions.get('window');

// Comprehensive PH Geographic Data (Regions & Provinces)
const PH_DATA: {
  regions: string[];
  provinces: Record<string, string[]>;
  cities: Record<string, string[]>;
  barangays: Record<string, string[]>;
} = {
  regions: [
    'NCR (National Capital Region)',
    'CAR (Cordillera Administrative Region)',
    'Region I (Ilocos Region)',
    'Region II (Cagayan Valley)',
    'Region III (Central Luzon)',
    'Region IV-A (CALABARZON)',
    'MIMAROPA Region',
    'Region V (Bicol Region)',
    'Region VI (Western Visayas)',
    'Region VII (Central Visayas)',
    'Region VIII (Eastern Visayas)',
    'Region IX (Zamboanga Peninsula)',
    'Region X (Northern Mindanao)',
    'Region XI (Davao Region)',
    'Region XII (SOCCSKSARGEN)',
    'Region XIII (Caraga)',
    'BARMM (Bangsamoro Autonomous Region in Muslim Mindanao)'
  ],
  provinces: {
    'NCR (National Capital Region)': ['Metro Manila'],
    'CAR (Cordillera Administrative Region)': ['Abra', 'Apayao', 'Benguet', 'Ifugao', 'Kalinga', 'Mountain Province'],
    'Region I (Ilocos Region)': ['Ilocos Norte', 'Ilocos Sur', 'La Union', 'Pangasinan'],
    'Region II (Cagayan Valley)': ['Batanes', 'Cagayan', 'Isabela', 'Nueva Vizcaya', 'Quirino'],
    'Region III (Central Luzon)': ['Aurora', 'Bataan', 'Bulacan', 'Nueva Ecija', 'Pampanga', 'Tarlac', 'Zambales'],
    'Region IV-A (CALABARZON)': ['Batangas', 'Cavite', 'Laguna', 'Quezon', 'Rizal'],
    'MIMAROPA Region': ['Marinduque', 'Occidental Mindoro', 'Oriental Mindoro', 'Palawan', 'Romblon'],
    'Region V (Bicol Region)': ['Albay', 'Camarines Norte', 'Camarines Sur', 'Catanduanes', 'Masbate', 'Sorsogon'],
    'Region VI (Western Visayas)': ['Aklan', 'Antique', 'Capiz', 'Guimaras', 'Iloilo', 'Negros Occidental'],
    'Region VII (Central Visayas)': ['Bohol', 'Cebu', 'Negros Oriental', 'Siquijor'],
    'Region VIII (Eastern Visayas)': ['Biliran', 'Eastern Samar', 'Leyte', 'Northern Samar', 'Samar', 'Southern Leyte'],
    'Region IX (Zamboanga Peninsula)': ['Zamboanga del Norte', 'Zamboanga del Sur', 'Zamboanga Sibugay'],
    'Region X (Northern Mindanao)': ['Bukidnon', 'Camiguin', 'Lanao del Norte', 'Misamis Occidental', 'Misamis Oriental'],
    'Region XI (Davao Region)': ['Davao de Oro', 'Davao del Norte', 'Davao del Sur', 'Davao Occidental', 'Davao Oriental'],
    'Region XII (SOCCSKSARGEN)': ['Cotabato', 'Sarangani', 'South Cotabato', 'Sultan Kudarat'],
    'Region XIII (Caraga)': ['Agusan del Norte', 'Agusan del Sur', 'Dinagat Islands', 'Surigao del Norte', 'Surigao del Sur'],
    'BARMM (Bangsamoro Autonomous Region in Muslim Mindanao)': ['Basilan', 'Lanao del Sur', 'Maguindanao', 'Sulu', 'Tawi-Tawi']
  },
  cities: {
    'Metro Manila': ['Parañaque', 'Manila', 'Quezon City', 'Makati', 'Taguig', 'Pasig', 'Las Piñas'],
    'Benguet': ['Baguio City', 'La Trinidad'],
    'Pangasinan': ['Dagupan City', 'Urdaneta City', 'San Carlos City'],
    'Bulacan': ['Malolos', 'Meycauayan', 'San Jose del Monte'],
    'Pampanga': ['San Fernando', 'Angeles City', 'Mabalacat'],
    'Cavite': ['Imus', 'Bacoor', 'Dasmarinas', 'Tagaytay'],
    'Laguna': ['Sta. Rosa', 'Calamba', 'Binan', 'San Pablo'],
    'Cebu': ['Cebu City', 'Mandaue City', 'Lapu-Lapu City', 'Talisay'],
    'Iloilo': ['Iloilo City', 'Passi City'],
    'Davao del Sur': ['Davao City', 'Digos City']
  },
  barangays: {
    'Parañaque': ['Sun Valley', 'Don Bosco', 'Moonwalk', 'Merville', 'BF Homes', 'San Antonio'],
    'Cebu City': ['Lahug', 'Mabolo', 'Guadalupe', 'Banilad'],
    'Davao City': ['Buhangin', 'Talomo', 'Agdao', 'Toril'],
    'Manila': ['Binondo', 'Ermita', 'Malate', 'Sampaloc', 'Tondo']
  }
};

interface AddressPickerProps {
  onAddressChange: (address: any) => void;
}

export default function AddressPicker({ onAddressChange }: AddressPickerProps) {
  const [address, setAddress] = useState({
    region: '',
    province: '',
    city: '',
    barangay: ''
  });

  const [activeSelector, setActiveSelector] = useState<string | null>(null);

  const handleSelect = (level: string, value: string) => {
    const newAddress = { ...address, [level]: value };
    
    // Reset child levels if parent changes
    if (level === 'region') {
      newAddress.province = PH_DATA.provinces[value]?.[0] || '';
      newAddress.city = PH_DATA.cities[newAddress.province]?.[0] || '';
      newAddress.barangay = PH_DATA.barangays[newAddress.city]?.[0] || '';
    } else if (level === 'province') {
      newAddress.city = PH_DATA.cities[value]?.[0] || '';
      newAddress.barangay = PH_DATA.barangays[newAddress.city]?.[0] || '';
    } else if (level === 'city') {
      newAddress.barangay = PH_DATA.barangays[value]?.[0] || '';
    }

    setAddress(newAddress);
    onAddressChange(newAddress);
    setActiveSelector(null);
  };

  const renderSelector = (level: keyof typeof address, label: string, data: string[]) => (
    <View style={styles.selectorWrapper}>
      <Text style={styles.inputLabel}>{label}</Text>
      <TouchableOpacity 
        style={styles.selector} 
        onPress={() => setActiveSelector(level)}
      >
        <Text style={styles.selectorText}>{address[level] || `Select ${label}`}</Text>
        <ChevronDown size={18} color="#757682" />
      </TouchableOpacity>

      <Modal visible={activeSelector === level} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select {label}</Text>
              <TouchableOpacity onPress={() => setActiveSelector(null)}>
                <Text style={styles.closeBtn}>Done</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              data={data}
              keyExtractor={item => item}
              renderItem={({ item }) => (
                <TouchableOpacity 
                  style={styles.option} 
                  onPress={() => handleSelect(level, item)}
                >
                  <Text style={[styles.optionText, address[level] === item && styles.optionTextActive]}>{item}</Text>
                  {address[level] === item && <Check size={18} color="#00236f" />}
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
         <MapPin size={18} color="#00236f" />
         <Text style={styles.title}>RESIDENCY ADDRESS (PH ONLY)</Text>
      </View>
      
      {renderSelector('region', 'Region', PH_DATA.regions)}
      {renderSelector('province', 'Province', PH_DATA.provinces[address.region] || [])}
      <View style={styles.row}>
         <View style={{ flex: 1, marginRight: 8 }}>
            {renderSelector('city', 'City/Municipality', (PH_DATA.cities[address.province] || []).length > 0 ? PH_DATA.cities[address.province] : ['Select City'])}
         </View>
         <View style={{ flex: 1, marginLeft: 8 }}>
            {renderSelector('barangay', 'Barangay', (PH_DATA.barangays[address.city] || []).length > 0 ? PH_DATA.barangays[address.city] : ['Select Barangay'])}
         </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: '#fff', borderRadius: 20, padding: 16, marginTop: 8, borderWidth: 1, borderColor: '#edeef0' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 },
  title: { fontSize: 11, fontWeight: '800', color: '#00236f', letterSpacing: 1 },
  selectorWrapper: { marginBottom: 12 },
  inputLabel: { fontSize: 10, fontWeight: '700', color: '#757682', marginBottom: 4, marginLeft: 4 },
  selector: { height: 48, backgroundColor: '#f8f9fb', borderRadius: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 12, borderWidth: 1, borderColor: '#edeef0' },
  selectorText: { fontSize: 12, color: '#191c1e', fontWeight: '600' },
  row: { flexDirection: 'row' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 32, borderTopRightRadius: 32, paddingBottom: 40, maxHeight: height * 0.6 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 24, borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  modalTitle: { fontSize: 18, fontWeight: '800', color: '#191c1e' },
  closeBtn: { fontSize: 14, fontWeight: '700', color: '#00236f' },
  option: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 18, borderBottomWidth: 1, borderBottomColor: '#f8f9fb' },
  optionText: { fontSize: 14, color: '#444651', fontWeight: '500' },
  optionTextActive: { color: '#00236f', fontWeight: '700' },
});
