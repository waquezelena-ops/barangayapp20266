import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { FileText, Gavel, Stethoscope } from 'lucide-react-native';
import { ResidentMode } from '@presentation/screens/Resident/hooks/useDocumentRequest';

interface Props {
  mode: ResidentMode;
  setMode: (m: ResidentMode) => void;
  setFlowStep: (s: number) => void;
}

export const FeatureSwitcher: React.FC<Props> = ({ mode, setMode, setFlowStep }) => {
  return (
    <View style={styles.featureSelector}>
      <TouchableOpacity 
        style={[styles.featureTab, mode === 'documents' && styles.featureTabActive]} 
        onPress={() => { setMode('documents'); setFlowStep(0); }}
      >
        <FileText size={18} color={mode === 'documents' ? '#fff' : '#757682'} />
        <Text style={[styles.featureTabText, mode === 'documents' && styles.featureTabTextActive]}>Documents</Text>
      </TouchableOpacity>
      
      <TouchableOpacity 
        style={[styles.featureTab, mode === 'lupon' && styles.featureTabActive]} 
        onPress={() => { setMode('lupon'); setFlowStep(0); }}
      >
        <Gavel size={18} color={mode === 'lupon' ? '#fff' : '#757682'} />
        <Text style={[styles.featureTabText, mode === 'lupon' && styles.featureTabTextActive]}>Hearings</Text>
      </TouchableOpacity>
      
      <TouchableOpacity 
        style={[styles.featureTab, mode === 'health' && styles.featureTabActive]} 
        onPress={() => { setMode('health'); setFlowStep(0); }}
      >
        <Stethoscope size={18} color={mode === 'health' ? '#fff' : '#757682'} />
        <Text style={[styles.featureTabText, mode === 'health' && styles.featureTabTextActive]}>Health</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  featureSelector: { 
    flexDirection: 'row', 
    backgroundColor: '#fff', 
    padding: 12, 
    marginHorizontal: 16, 
    marginTop: 12, 
    borderRadius: 20, 
    gap: 8, 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 4 }, 
    shadowOpacity: 0.05, 
    shadowRadius: 10, 
    elevation: 2 
  },
  featureTab: { 
    flex: 1, 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    paddingVertical: 10, 
    borderRadius: 12, 
    gap: 6, 
    backgroundColor: '#f8f9fb' 
  },
  featureTabActive: { backgroundColor: '#00236f' },
  featureTabText: { fontSize: 12, fontWeight: '700', color: '#757682' },
  featureTabTextActive: { color: '#fff' },
});
