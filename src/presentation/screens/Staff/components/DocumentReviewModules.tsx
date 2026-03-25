import React from 'react';
import { 
  View, Text, StyleSheet, Image, ScrollView, 
  TextInput, Modal, KeyboardAvoidingView, Platform, 
  TouchableOpacity 
} from 'react-native';
import { 
  FileText, User, MapPin, Calendar, Info, 
  CheckCircle, XCircle 
} from 'lucide-react-native';

export const ApplicationDetails: React.FC<{ item: any }> = ({ item }) => (
  <View style={styles.card}>
    <View style={styles.cardHeader}>
       <View style={styles.typeBadge}>
          <Text style={styles.typeText}>{item.document_type?.toUpperCase()}</Text>
       </View>
       <Text style={styles.dateText}>{new Date(item.created_at).toLocaleDateString()}</Text>
    </View>

    <View style={styles.infoRow}>
       <User size={18} color="#757682" />
       <View>
          <Text style={styles.infoLabel}>APPLICANT</Text>
          <Text style={styles.infoValue}>{item.profiles?.fullname || 'Unknown'}</Text>
       </View>
    </View>

    <View style={styles.infoRow}>
       <Info size={18} color="#757682" />
       <View>
          <Text style={styles.infoLabel}>PURPOSE</Text>
          <Text style={styles.infoValue}>{item.purpose || 'Not specified'}</Text>
       </View>
    </View>

    {item.requirements && Object.keys(item.requirements).length > 0 && (
      <View style={styles.requirementsBox}>
         <Text style={styles.reqTitle}>SUBMITTED DATA</Text>
         {Object.entries(item.requirements).map(([key, val]: [string, any]) => (
           <View key={key} style={styles.reqRow}>
              <Text style={styles.reqKey}>{key.replace(/([A-Z])/g, ' $1').toUpperCase()}:</Text>
              <Text style={styles.reqVal}>{String(val)}</Text>
           </View>
         ))}
      </View>
    )}
  </View>
);

export const DocumentPreview: React.FC<{ imageUrl: string }> = ({ imageUrl }) => (
  <View style={styles.previewCard}>
    <Text style={styles.previewLabel}>SUPPORTING DOCUMENT / ID</Text>
    {imageUrl ? (
      <Image source={{ uri: imageUrl }} style={styles.previewImg} />
    ) : (
      <View style={styles.noImgPlaceholder}>
        <FileText size={48} color="#c5c5d3" />
        <Text style={styles.noImgText}>No document image uploaded</Text>
      </View>
    )}
  </View>
);

const styles = StyleSheet.create({
  card: { backgroundColor: '#fff', borderRadius: 24, padding: 20, marginBottom: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  typeBadge: { backgroundColor: '#f0f3ff', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 100 },
  typeText: { fontSize: 11, fontWeight: '900', color: '#00236f', letterSpacing: 0.5 },
  dateText: { fontSize: 12, color: '#757682', fontWeight: '600' },
  infoRow: { flexDirection: 'row', gap: 14, marginBottom: 18 },
  infoLabel: { fontSize: 10, fontWeight: '800', color: '#757682', letterSpacing: 1, marginBottom: 2 },
  infoValue: { fontSize: 15, fontWeight: '700', color: '#191c1e' },
  requirementsBox: { marginTop: 10, padding: 16, backgroundColor: '#f8f9fb', borderRadius: 16, gap: 8 },
  reqTitle: { fontSize: 11, fontWeight: '900', color: '#00236f', marginBottom: 4 },
  reqRow: { flexDirection: 'row', justifyContent: 'space-between' },
  reqKey: { fontSize: 11, fontWeight: '700', color: '#757682' },
  reqVal: { fontSize: 11, fontWeight: '800', color: '#191c1e', flex: 1, textAlign: 'right', marginLeft: 12 },
  previewCard: { backgroundColor: '#fff', borderRadius: 24, padding: 20, marginBottom: 20, gap: 12 },
  previewLabel: { fontSize: 11, fontWeight: '900', color: '#757682', letterSpacing: 1 },
  previewImg: { width: '100%', height: 300, borderRadius: 16, backgroundColor: '#f8f9fb', resizeMode: 'cover' },
  noImgPlaceholder: { width: '100%', height: 200, borderRadius: 16, backgroundColor: '#f8f9fb', justifyContent: 'center', alignItems: 'center', gap: 12, borderStyle: 'dotted', borderWidth: 1, borderColor: '#c5c5d3' },
  noImgText: { fontSize: 13, color: '#757682', fontWeight: '600' },
});
