import React, { useEffect, useRef } from 'react';
import { 
  View, Text, StyleSheet, Modal, TouchableOpacity, 
  Dimensions, Animated, Easing 
} from 'react-native';
import { ShieldCheck, Sparkles, X } from 'lucide-react-native';
import { BlurView } from 'expo-blur';

const { width, height } = Dimensions.get('window');

interface VerifiedSuccessModalProps {
  visible: boolean;
  onClose: () => void;
  residentName: string;
}

export const VerifiedSuccessModal: React.FC<VerifiedSuccessModalProps> = ({ 
  visible, onClose, residentName 
}) => {
  const scale = useRef(new Animated.Value(0.3)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const rotate = useRef(new Animated.Value(0)).current;
  const shine = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(scale, {
          toValue: 1,
          tension: 40,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.loop(
          Animated.timing(rotate, {
            toValue: 1,
            duration: 12000,
            easing: Easing.linear,
            useNativeDriver: true,
          })
        ),
        Animated.loop(
          Animated.sequence([
            Animated.timing(shine, { toValue: 1, duration: 2500, easing: Easing.bezier(0.4, 0, 0.2, 1), useNativeDriver: true }),
            Animated.timing(shine, { toValue: 0, duration: 0, useNativeDriver: true }),
            Animated.delay(1000),
          ])
        )
      ]).start();
    } else {
      scale.setValue(0.3);
      opacity.setValue(0);
      rotate.setValue(0);
    }
  }, [visible]);

  const spin = rotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const shineTranslate = shine.interpolate({
    inputRange: [0, 1],
    outputRange: [-width, width],
  });

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <BlurView intensity={20} tint="dark" style={StyleSheet.absoluteFill} />
        
        <Animated.View style={[
          styles.content, 
          { opacity, transform: [{ scale }] }
        ]}>
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <X size={20} color="#757682" />
          </TouchableOpacity>

          {/* Background Rays */}
          <Animated.View style={[styles.rays, { transform: [{ rotate: spin }] }]}>
            {[...Array(8)].map((_, i) => (
              <View key={i} style={[styles.ray, { transform: [{ rotate: `${i * 45}deg` }] }]} />
            ))}
          </Animated.View>

          <View style={styles.iconContainer}>
            <View style={styles.mainIconBlob} />
            <ShieldCheck size={64} color="#00714d" />
            <Animated.View style={styles.sparkle1}>
              <Sparkles size={24} color="#6ffbbe" />
            </Animated.View>
            <Animated.View style={styles.sparkle2}>
              <Sparkles size={18} color="#6ffbbe" />
            </Animated.View>
          </View>

          <Text style={styles.title}>IDENTITY VERIFIED!</Text>
          <Text style={styles.name}>{residentName.toUpperCase()}</Text>
          <Text style={styles.subtitle}>
            Congratulations! You now have full access to all Barangay priority services.
          </Text>

          <View style={styles.perksContainer}>
            <View style={styles.perkRow}>
              <View style={styles.dot} />
              <Text style={styles.perkText}>Priority Document Requests</Text>
            </View>
            <View style={styles.perkRow}>
              <View style={styles.dot} />
              <Text style={styles.perkText}>Health Portal Appointments</Text>
            </View>
            <View style={styles.perkRow}>
              <View style={styles.dot} />
              <Text style={styles.perkText}>Legal & Complaint Services</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.actionBtn} onPress={onClose} activeOpacity={0.8}>
            <Text style={styles.actionBtnText}>Explore Services</Text>
          </TouchableOpacity>

          <View style={styles.shineWrap}>
             <Animated.View style={[styles.shine, { transform: [{ translateX: shineTranslate }] }]} />
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,18,48,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  content: {
    backgroundColor: '#fff',
    borderRadius: 36,
    padding: 32,
    width: '100%',
    alignItems: 'center',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.25,
    shadowRadius: 40,
    elevation: 20,
  },
  closeBtn: {
    position: 'absolute',
    top: 20,
    right: 20,
    zIndex: 10,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f8f9fb',
    justifyContent: 'center',
    alignItems: 'center',
  },
  rays: {
    position: 'absolute',
    top: -50,
    width: 300,
    height: 300,
    justifyContent: 'center',
    alignItems: 'center',
    opacity: 0.05,
  },
  ray: {
    position: 'absolute',
    width: 2,
    height: 200,
    backgroundColor: '#00714d',
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#e6fcf5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    position: 'relative',
  },
  mainIconBlob: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 2,
    borderColor: '#e6fcf5',
    opacity: 0.5,
  },
  sparkle1: {
    position: 'absolute',
    top: 0,
    right: 0,
  },
  sparkle2: {
    position: 'absolute',
    bottom: 10,
    left: 0,
  },
  title: {
    fontSize: 14,
    fontWeight: '900',
    color: '#00714d',
    letterSpacing: 2,
    marginBottom: 8,
  },
  name: {
    fontSize: 28,
    fontWeight: '900',
    color: '#001d4a',
    textAlign: 'center',
    marginBottom: 16,
    letterSpacing: -1,
  },
  subtitle: {
    fontSize: 15,
    color: '#757682',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 28,
  },
  perksContainer: {
    width: '100%',
    backgroundColor: '#f8f9fb',
    borderRadius: 24,
    padding: 20,
    marginBottom: 32,
    gap: 12,
  },
  perkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#00714d',
  },
  perkText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#191c1e',
  },
  actionBtn: {
    backgroundColor: '#001d4a',
    width: '100%',
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#001d4a',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 8,
  },
  actionBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
  },
  shineWrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: 'none',
  },
  shine: {
    width: width * 0.4,
    height: '100%',
    backgroundColor: 'rgba(255,255,255,0.4)',
    transform: [{ skewX: '-25deg' }],
  }
});
