import React from 'react';
import { 
  View, Text, StyleSheet, TouchableOpacity, TextInput, 
  ActivityIndicator, Dimensions 
} from 'react-native';
import { BlurView } from 'expo-blur';
import { X } from 'lucide-react-native';

interface ProfileEditFormProps {
  firstName: string;
  setFirstName: (t: string) => void;
  lastName: string;
  setLastName: (t: string) => void;
  email: string;
  setEmail: (t: string) => void;
  mobileNumber: string;
  setMobileNumber: (t: string) => void;
  street: string;
  setStreet: (t: string) => void;
  subdivision: string;
  setSubdivision: (t: string) => void;
  barangay: string;
  setBarangay: (t: string) => void;
  city: string;
  setCity: (t: string) => void;
  province: string;
  setProvince: (t: string) => void;
  isSaving: boolean;
  handleSave: () => void;
  handleCancel: () => void;
}

export const ProfileEditForm: React.FC<ProfileEditFormProps> = ({
  firstName, setFirstName, lastName, setLastName, email, setEmail,
  mobileNumber, setMobileNumber, street, setStreet, subdivision, setSubdivision,
  barangay, setBarangay, city, setCity, province, setProvince,
  isSaving, handleSave, handleCancel
}) => {
  return (
    <View style={styles.editCard}>
      <BlurView intensity={20} style={StyleSheet.absoluteFill} tint="light" />
      <View style={styles.editCardHeader}>
        <View>
          <Text style={styles.editCardTitle}>Edit Profile</Text>
          <Text style={styles.editCardSub}>UPDATE YOUR PERSONAL INFORMATION</Text>
        </View>
        <TouchableOpacity onPress={handleCancel} style={styles.closeEditBtn}>
          <X size={20} color="#757682" />
        </TouchableOpacity>
      </View>

      <Text style={styles.inputLabel}>FULL NAME</Text>
      <View style={styles.nameRow}>
        <TextInput style={styles.inlineInput} value={firstName} onChangeText={setFirstName} placeholder="First Name" placeholderTextColor="#aaa" />
        <TextInput style={styles.inlineInput} value={lastName} onChangeText={setLastName} placeholder="Last Name" placeholderTextColor="#aaa" />
      </View>

      <Text style={styles.inputLabel}>EMAIL ADDRESS</Text>
      <TextInput style={styles.fullInput} value={email} onChangeText={setEmail} placeholder="Email" keyboardType="email-address" autoCapitalize="none" placeholderTextColor="#aaa" />

      <Text style={styles.inputLabel}>MOBILE NUMBER</Text>
      <TextInput style={styles.fullInput} value={mobileNumber} onChangeText={setMobileNumber} placeholder="Mobile Number" keyboardType="phone-pad" placeholderTextColor="#aaa" />

      <Text style={styles.inputLabel}>ADDRESS</Text>
      <TextInput style={styles.fullInput} value={street} onChangeText={setStreet} placeholder="Street / House No." placeholderTextColor="#aaa" />
      <View style={styles.nameRow}>
        <TextInput style={styles.inlineInput} value={subdivision} onChangeText={setSubdivision} placeholder="Subdivision" placeholderTextColor="#aaa" />
        <TextInput style={styles.inlineInput} value={barangay} onChangeText={setBarangay} placeholder="Barangay" placeholderTextColor="#aaa" />
      </View>
      <View style={styles.nameRow}>
        <TextInput style={styles.inlineInput} value={city} onChangeText={setCity} placeholder="City" placeholderTextColor="#aaa" />
        <TextInput style={styles.inlineInput} value={province} onChangeText={setProvince} placeholder="Province" placeholderTextColor="#aaa" />
      </View>

      <View style={styles.editActions}>
        <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={isSaving}>
          {isSaving ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveBtnText}>Save Changes</Text>}
        </TouchableOpacity>
        <TouchableOpacity style={styles.cancelLink} onPress={handleCancel}>
          <Text style={styles.cancelLinkText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  editCard: { 
    backgroundColor: 'rgba(255,255,255,0.7)', 
    borderRadius: 36, 
    padding: 28, 
    shadowColor: '#00236f', 
    shadowOffset: { width: 0, height: 20 }, 
    shadowOpacity: 0.1, 
    shadowRadius: 30, 
    elevation: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.5)',
    overflow: 'hidden'
  },
  editCardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 },
  editCardTitle: { fontSize: 24, fontWeight: '900', color: '#0f172a', letterSpacing: -0.8 },
  editCardSub: { fontSize: 9, fontWeight: '900', color: '#94a3b8', letterSpacing: 1.5, marginTop: 4 },
  closeEditBtn: { width: 44, height: 44, borderRadius: 14, backgroundColor: '#f1f5f9', justifyContent: 'center', alignItems: 'center' },
  inputLabel: { fontSize: 10, fontWeight: '900', color: '#94a3b8', letterSpacing: 1.5, marginBottom: 8, marginTop: 20, textTransform: 'uppercase' },
  nameRow: { flexDirection: 'row', gap: 12, marginBottom: 4 },
  inlineInput: { 
    flex: 1, 
    height: 56, 
    backgroundColor: '#f8fafc', 
    borderRadius: 16, 
    paddingHorizontal: 18, 
    fontSize: 15, 
    fontWeight: '600', 
    color: '#1e293b', 
    borderWidth: 1, 
    borderColor: '#f1f5f9' 
  },
  fullInput: { 
    height: 56, 
    backgroundColor: '#f8fafc', 
    borderRadius: 16, 
    paddingHorizontal: 18, 
    fontSize: 15, 
    fontWeight: '600', 
    color: '#1e293b', 
    borderWidth: 1, 
    borderColor: '#f1f5f9', 
    marginBottom: 4 
  },
  editActions: { marginTop: 32, gap: 12 },
  saveBtn: { 
    height: 60, 
    backgroundColor: '#001d4a', 
    borderRadius: 20, 
    justifyContent: 'center', 
    alignItems: 'center',
    shadowColor: '#001d4a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 4
  },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: '800', letterSpacing: 0.5 },
  cancelLink: { alignSelf: 'center', padding: 12 },
  cancelLinkText: { fontSize: 14, fontWeight: '800', color: '#94a3b8' },
});
