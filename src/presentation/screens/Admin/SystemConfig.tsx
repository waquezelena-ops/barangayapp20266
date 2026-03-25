import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Switch, TouchableOpacity, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
  Settings, 
  ChevronLeft, 
  Bell, 
  ShieldAlert, 
  Smartphone, 
  Database,
  Clock,
  Save,
  CreditCard,
  QrCode,
  DollarSign as Dollar
} from 'lucide-react-native';
import { supabase } from '@core/services/supabase';
import { TextInput } from 'react-native';

export default function SystemConfig({ onBack }: { onBack: () => void }) {
  const [sosHigh, setSosHigh] = useState(true);
  const [autoSync, setAutoSync] = useState(true);
  const [smsReminders, setSmsReminders] = useState(false);
  const [adminMode, setAdminMode] = useState(false);
  
  const [loading, setLoading] = useState(true);
  const [fees, setFees] = useState<any>({});
  const [qrUrl, setQrUrl] = useState('');
  const [configId, setConfigId] = useState<string | null>(null);

  React.useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    setLoading(true);
    const { data } = await supabase.from('barangay_configurations').select('*').single();
    if (data) {
      setConfigId(data.id);
      setFees(data.document_fees || {});
      setQrUrl(data.ewallet_qr_url || '');
    }
    setLoading(false);
  };

  const handleSave = async () => {
    const { error } = await supabase
      .from('barangay_configurations')
      .upsert({
         id: configId,
         document_fees: fees,
         ewallet_qr_url: qrUrl,
         updated_at: new Date().toISOString()
      });

    if (!error) {
      Alert.alert('Configuration Saved', 'System settings have been updated and synced across all modules.');
    } else {
      Alert.alert('Save Failed', error.message);
    }
  };

  const updateFee = (key: string, val: string) => {
    const num = parseInt(val) || 0;
    setFees((prev: any) => ({ ...prev, [key]: num }));
  };

  const ConfigItem = ({ icon, label, sub, value, onValueChange }: any) => (
    <View style={styles.configItem}>
       <View style={styles.configLeft}>
          <View style={styles.iconBox}>{icon}</View>
          <View>
             <Text style={styles.configLabel}>{label}</Text>
             <Text style={styles.configSub}>{sub}</Text>
          </View>
       </View>
       <Switch 
         value={value} 
         onValueChange={onValueChange}
         trackColor={{ false: '#edeef0', true: '#1e3a8a' }}
         thumbColor={value ? '#fff' : '#f4f3f4'}
       />
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <ChevronLeft size={24} color="#00236f" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>System Configuration</Text>
        <TouchableOpacity onPress={handleSave}>
          <Save size={20} color="#00236f" />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.sectionTitle}>Emergency Protocols</Text>
        <ConfigItem 
          icon={<ShieldAlert size={20} color="#ba1a1a" />}
          label="High-Sensitivity SOS"
          sub="Reduce trigger delay to 1.5 seconds"
          value={sosHigh}
          onValueChange={setSosHigh}
        />
        <ConfigItem 
          icon={<Bell size={20} color="#00236f" />}
          label="Responder SMS Alerts"
          sub="Push SMS to nearest personnel on SOS"
          value={smsReminders}
          onValueChange={setSmsReminders}
        />

        <View style={styles.spacer} />
        
        <Text style={styles.sectionTitle}>Data & Sync</Text>
        <ConfigItem 
          icon={<Database size={20} color="#006c49" />}
          label="Auto-Sync (Offline First)"
          sub="Sync Local DB with Supabase when online"
          value={autoSync}
          onValueChange={setAutoSync}
        />
        <ConfigItem 
          icon={<Clock size={20} color="#757682" />}
          label="Audit Depth (30 Days)"
          sub="Log history retention period"
          value={true}
          onValueChange={() => {}}
        />

        <View style={styles.spacer} />

        <Text style={styles.sectionTitle}>System Access</Text>
        <ConfigItem 
          icon={<Smartphone size={20} color="#1e3a8a" />}
          label="Maintenance Mode"
          sub="Restrict resident access for updates"
          value={adminMode}
          onValueChange={setAdminMode}
        />

        <View style={styles.spacer} />

        <Text style={styles.sectionTitle}>Document Fees & Payments</Text>
        <View style={styles.feeCard}>
           <View style={styles.feeHeader}>
              <CreditCard size={20} color="#00236f" />
              <Text style={styles.feeTitle}>Service Fee Manager</Text>
           </View>
           {Object.keys(fees).map((docType) => (
             <View key={docType} style={styles.feeItem}>
                <Text style={styles.feeLabel}>{docType}</Text>
                <View style={styles.feeInputBox}>
                   <Text style={styles.currencyPrefix}>₱</Text>
                   <TextInput 
                     style={styles.feeInput}
                     keyboardType="numeric"
                     value={fees[docType]?.toString()}
                     onChangeText={(v) => updateFee(docType, v)}
                   />
                </View>
             </View>
           ))}
        </View>

        <View style={styles.configItem}>
           <View style={styles.configLeft}>
              <View style={[styles.iconBox, { backgroundColor: '#f0fdf4' }]}>
                 <QrCode size={20} color="#166534" />
              </View>
              <View style={{ flex: 1 }}>
                 <Text style={styles.configLabel}>E-Wallet QR Code</Text>
                 <TextInput 
                   style={styles.qrInput}
                   placeholder="Enter Remote Image URL"
                   value={qrUrl}
                   onChangeText={setQrUrl}
                 />
              </View>
           </View>
        </View>

        <TouchableOpacity style={styles.advancedBtn}>
           <Text style={styles.advancedText}>ADVANCED DEVELOPER TOOLS</Text>
        </TouchableOpacity>

        <Text style={styles.versionHeader}>BarangayHub PRO v2.4.1 (Stable)</Text>
      </ScrollView>
      </KeyboardAvoidingView>

      <View style={styles.footer}>
         <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
            <Text style={styles.saveBtnText}>APPLY CHANGES</Text>
         </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fb' },
  header: { height: 64, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#edeef0' },
  backBtn: { padding: 8 },
  headerTitle: { fontSize: 17, fontWeight: '700', color: '#191c1e' },
  content: { padding: 20, paddingBottom: 100 },
  sectionTitle: { fontSize: 12, fontWeight: '800', color: '#757682', letterSpacing: 1, marginBottom: 16, textTransform: 'uppercase' },
  configItem: { backgroundColor: '#fff', padding: 20, borderRadius: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 1 },
  configLeft: { flexDirection: 'row', alignItems: 'center', gap: 16, flex: 1 },
  iconBox: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#f3f4f6', justifyContent: 'center', alignItems: 'center' },
  configLabel: { fontSize: 16, fontWeight: '700', color: '#191c1e' },
  configSub: { fontSize: 12, color: '#757682', marginTop: 2 },
  spacer: { height: 24 },
  advancedBtn: { marginTop: 12, padding: 16, alignItems: 'center', borderRadius: 16, borderWidth: 1, borderColor: '#edeef0' },
  advancedText: { fontSize: 11, fontWeight: '800', color: '#757682', letterSpacing: 1 },
  versionHeader: { textAlign: 'center', marginTop: 40, fontSize: 10, color: '#c5c5d3', fontWeight: '700' },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 20, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#edeef0' },
  saveBtn: { height: 56, backgroundColor: '#1e3a8a', borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  saveBtnText: { color: '#fff', fontSize: 14, fontWeight: '800', letterSpacing: 0.5 },
  feeCard: { backgroundColor: '#fff', borderRadius: 24, padding: 20, marginBottom: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 1 },
  feeHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20, borderBottomWidth: 1, borderBottomColor: '#f3f4f6', paddingBottom: 12 },
  feeTitle: { fontSize: 16, fontWeight: '800', color: '#00236f' },
  feeItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  feeLabel: { fontSize: 14, color: '#444651', fontWeight: '600', flex: 1 },
  feeInputBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f8f9fb', borderRadius: 12, paddingHorizontal: 12, height: 44, width: 100 },
  currencyPrefix: { fontSize: 14, fontWeight: '700', color: '#757682', marginRight: 4 },
  feeInput: { flex: 1, fontSize: 15, fontWeight: '800', color: '#191c1e', padding: 0 },
  qrInput: { fontSize: 12, color: '#1e3a8a', marginTop: 4, backgroundColor: '#f8fdfa', borderRadius: 8, paddingHorizontal: 8, height: 32, borderWidth: 1, borderColor: '#dcfce7' },
});
