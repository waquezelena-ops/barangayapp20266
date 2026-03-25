import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, Dimensions } from 'react-native';
import { BlurView } from 'expo-blur';
import { CheckCircle2, Clock, XCircle, AlertCircle, Info, ChevronRight, Hash } from 'lucide-react-native';
import * as Animatable from 'react-native-animatable';

const { width, height } = Dimensions.get('window');

interface StatusDetailModalProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  id: string;
  items: { label: string, value: string }[];
  status?: string;
  color?: string;
}

const getStatusIcon = (status?: string, color?: string) => {
  const s = status?.toLowerCase() || '';
  if (s.includes('ready') || s.includes('claimed') || s.includes('completed') || s.includes('resolved')) {
    return <CheckCircle2 size={24} color={color || '#007a5e'} />;
  }
  if (s.includes('pending') || s.includes('processing')) {
    return <Clock size={24} color={color || '#d46b08'} />;
  }
  if (s.includes('rejected') || s.includes('cancelled') || s.includes('failed')) {
    return <XCircle size={24} color={color || '#ba1a1a'} />;
  }
  return <Info size={24} color={color || '#00236f'} />;
};

export const StatusDetailModal: React.FC<StatusDetailModalProps> = ({ 
  visible, onClose, title, id, items, status, color 
}) => (
  <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
    <View style={styles.centeredOverlay}>
      <BlurView intensity={90} style={StyleSheet.absoluteFill} tint="dark" />
      <TouchableOpacity 
        style={StyleSheet.absoluteFill} 
        activeOpacity={1} 
        onPress={onClose} 
      />
      
      <Animatable.View 
        animation="zoomIn" 
        duration={400} 
        style={styles.premiumPopup}
      >
        <View style={styles.modalHandle} />
        
        <View style={styles.popupHeader}>
           <Animatable.View 
             animation="pulse" 
             iterationCount="infinite" 
             style={[styles.popupIconCircle, { backgroundColor: (color || '#00236f') + '15' }]}
           >
             {getStatusIcon(status, color)}
           </Animatable.View>
           <View style={styles.headerText}>
             <Text style={styles.premiumPopupTitle}>{title}</Text>
             <View style={styles.idBadge}>
               <Hash size={10} color="#757682" />
               <Text style={styles.premiumPopupSub}>{id?.substring(0, 12).toUpperCase()}</Text>
             </View>
           </View>
        </View>

        <View style={styles.premiumPopupContent}>
          {items.map((item, idx) => (
            <View key={idx} style={[styles.premiumPopupRow, idx === items.length - 1 && { borderBottomWidth: 0 }]}>
              <View>
                <Text style={styles.premiumPopupLabel}>{item.label}</Text>
                <Text style={styles.premiumPopupValue}>{item.value}</Text>
              </View>
              <ChevronRight size={14} color="#edf2f7" />
            </View>
          ))}
          
          {status && (
            <View style={styles.statusSection}>
              <View style={styles.divider} />
              <View style={styles.statusRow}>
                <Text style={styles.premiumPopupLabel}>CURRENT STATUS</Text>
                <View style={[styles.statusTag, { backgroundColor: (color || '#00236f') + '15' }]}>
                  <View style={[styles.statusDot, { backgroundColor: color || '#00236f' }]} />
                  <Text style={[styles.statusTagText, { color: color || '#00236f' }]}>{status.toUpperCase()}</Text>
                </View>
              </View>
            </View>
          )}
        </View>

        <TouchableOpacity 
          style={[styles.premiumPopupBtn, { backgroundColor: color || '#001d4a' }]} 
          onPress={onClose}
          activeOpacity={0.8}
        >
          <Text style={styles.premiumPopupBtnText}>CLOSE DETAILS</Text>
        </TouchableOpacity>
      </Animatable.View>
    </View>
  </Modal>
);

const styles = StyleSheet.create({
  centeredOverlay: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center',
    paddingHorizontal: 20
  },
  modalHandle: { 
    width: 40, 
    height: 5, 
    backgroundColor: '#edeef0', 
    borderRadius: 2.5, 
    alignSelf: 'center', 
    marginBottom: 24 
  },
  premiumPopup: { 
    backgroundColor: '#fff', 
    width: '100%', 
    maxWidth: 400,
    borderRadius: 36, 
    padding: 24, 
    shadowColor: '#00236f', 
    shadowOffset: { width: 0, height: 20 }, 
    shadowOpacity: 0.3, 
    shadowRadius: 40, 
    elevation: 25 
  },
  popupHeader: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 16, 
    marginBottom: 8 
  },
  popupIconCircle: { 
    width: 56, 
    height: 56, 
    borderRadius: 18, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  headerText: {
    flex: 1,
    gap: 2
  },
  premiumPopupTitle: { 
    fontSize: 22, 
    fontWeight: '900', 
    color: '#001d4a', 
    letterSpacing: -0.5 
  },
  idBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4
  },
  premiumPopupSub: { 
    fontSize: 11, 
    fontWeight: '800', 
    color: '#757682', 
    letterSpacing: 1 
  },
  premiumPopupContent: { 
    backgroundColor: '#f8fafc', 
    borderRadius: 28, 
    padding: 20, 
    marginTop: 20, 
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#edf2f7'
  },
  premiumPopupRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingVertical: 12, 
    borderBottomWidth: 1, 
    borderBottomColor: '#edf2f7' 
  },
  premiumPopupLabel: { 
    fontSize: 10, 
    fontWeight: '800', 
    color: '#757682', 
    letterSpacing: 1, 
    marginBottom: 4,
    textTransform: 'uppercase'
  },
  premiumPopupValue: { 
    fontSize: 15, 
    fontWeight: '700', 
    color: '#191c1e' 
  },
  statusSection: {
    marginTop: 12,
  },
  divider: {
    height: 1,
    backgroundColor: '#edf2f7',
    marginBottom: 16
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  statusTag: { 
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14, 
    paddingVertical: 6, 
    borderRadius: 100 
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3
  },
  statusTagText: { 
    fontSize: 11, 
    fontWeight: '900', 
    letterSpacing: 0.5
  },
  premiumPopupBtn: { 
    width: '100%', 
    height: 60, 
    borderRadius: 20, 
    justifyContent: 'center', 
    alignItems: 'center', 
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5
  },
  premiumPopupBtnText: { 
    color: '#fff', 
    fontSize: 14, 
    fontWeight: '900', 
    letterSpacing: 1.5 
  },
});
