import React, { useEffect, useState, useCallback, useRef } from 'react';
import { View, Text, StyleSheet, Dimensions, Platform, TouchableOpacity } from 'react-native';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withSpring, 
  withTiming, 
  runOnJS,
  FadeInUp,
  FadeOutUp,
  Layout,
  ComplexAnimationBuilder
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Check, X, Info, AlertCircle, Sparkles } from 'lucide-react-native';
import { BlurView } from 'expo-blur';
import { toastService } from '@core/services/toastService';

const { width } = Dimensions.get('window');

const SPRING_CONFIG = {
  damping: 14,
  stiffness: 110,
  mass: 1,
  overshootClamping: false,
  restDisplacementThreshold: 0.1,
  restSpeedThreshold: 0.1,
};

const AnimatedIcon = ({ type }: { type: 'success' | 'error' | 'info' | 'warning' }) => {
  const scale = useSharedValue(0);
  const rotate = useSharedValue(-15);

  useEffect(() => {
    scale.value = withSpring(1, SPRING_CONFIG);
    rotate.value = withSpring(0, SPRING_CONFIG);
  }, []);

  const style = useAnimatedStyle(() => ({
    transform: [
      { scale: scale.value },
      { rotate: `${rotate.value}deg` }
    ]
  }));

  const getIcon = () => {
    switch (type) {
      case 'success': return <Check size={20} color="#fff" strokeWidth={3} />;
      case 'error': return <X size={20} color="#fff" strokeWidth={3} />;
      case 'warning': return <AlertCircle size={20} color="#fff" strokeWidth={3} />;
      default: return <Sparkles size={20} color="#fff" strokeWidth={3} />;
    }
  };

  const getBg = () => {
    switch (type) {
      case 'success': return '#006c49';
      case 'error': return '#ba1a1a';
      case 'warning': return '#f57c00';
      default: return '#00236f';
    }
  };

  return (
    <Animated.View style={[
      styles.iconCircle, 
      { backgroundColor: getBg() },
      style
    ]}>
      {getIcon()}
    </Animated.View>
  );
};

export default function CustomToast() {
  const [items, setItems] = useState<any[]>([]);
  const insets = useSafeAreaInsets();
  
  useEffect(() => {
    const unsub = toastService.subscribe((options) => {
      const id = Math.random().toString(36).substring(7);
      const newItem = { id, ...options };
      setItems(prev => [...prev, newItem]);
      
      const timer = setTimeout(() => {
        setItems(prev => prev.filter(i => i.id !== id));
      }, options.duration || 4000);
      
      return () => clearTimeout(timer);
    });

    return () => unsub();
  }, []);

  return (
    <View style={[styles.container, { top: insets.top + 8 }]} pointerEvents="box-none">
      {items.map((item, index) => (
        <Animated.View 
          key={item.id}
          entering={FadeInUp.springify().damping(12).stiffness(100)}
          exiting={withTiming(0, { duration: 250 }) as any}
          layout={Layout.springify()}
          style={styles.toastWrapper}
        >
          <BlurView intensity={Platform.OS === 'ios' ? 40 : 100} tint="dark" style={styles.toast}>
            <AnimatedIcon type={item.type || 'info'} />
            
            <View style={styles.content}>
              <Text style={styles.title}>{item.title || (item.type?.toUpperCase() || 'INFO')}</Text>
              <Text style={styles.message}>{item.message}</Text>
            </View>

            <TouchableOpacity 
              onPress={() => setItems(prev => prev.filter(i => i.id !== item.id))}
              style={styles.closeBtn}
            >
              <X size={16} color="rgba(255,255,255,0.4)" />
            </TouchableOpacity>
          </BlurView>
        </Animated.View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 99999,
    gap: 10,
  },
  toastWrapper: {
    width: width - 32,
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 14,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    gap: 2,
  },
  title: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1,
    opacity: 0.6,
  },
  message: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  closeBtn: {
    padding: 8,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
});

