import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, Dimensions, Animated } from 'react-native';
import { toastService } from '@core/services/toastService';
import { Heart, Calendar, Clock, CheckCircle } from 'lucide-react-native';
import { useAuth } from '@core/context/AuthContext';
import { supabase } from '@core/services/supabase';
import { messagingService } from '@core/services/MessagingService';

const { width } = Dimensions.get('window');

export default function HealthScheduling({ onBack }: { onBack: () => void }) {
  const { profile } = useAuth();
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [slot, setSlot] = useState('');
  const [loading, setLoading] = useState(false);
  const [busySlots, setBusySlots] = useState<string[]>([]);
  const [fetching, setFetching] = useState(false);

  // Entrance animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(24)).current;

  // Generate 30-min slots: 9:00 AM to 5:00 PM
  const generateSlots = () => {
    const timeSlots = [];
    let current = new Date();
    current.setHours(9, 0, 0, 0);
    const end = new Date();
    end.setHours(17, 0, 0, 0);

    while (current < end) {
      if (current.getHours() !== 12) { // Skip lunch hour
        timeSlots.push(current.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      }
      current.setMinutes(current.getMinutes() + 30);
    }
    return timeSlots;
  };

  const slots = generateSlots();

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 80, friction: 10, useNativeDriver: true }),
    ]).start();
    fetchBusySlots();
  }, [date]);

  const fetchBusySlots = async () => {
    setFetching(true);
    try {
      const { data, error } = await supabase
        .from('health_appointments')
        .select('time')
        .eq('date', date)
        .neq('status', 'cancelled');
      
      if (data) {
        setBusySlots(data.map(a => a.time));
      }
    } catch (e) {
      console.error("Error fetching slots:", e);
    } finally {
      setFetching(false);
    }
  };

  const handleSubmit = async () => {
    if (!profile || !slot) {
      toastService.show({ type: 'warning', message: 'Select a Slot', description: 'Please pick a time for your appointment.' });
      return;
    }
    setLoading(true);
    
    // Final check if slot is still available
    const { data: conflict } = await supabase
      .from('health_appointments')
      .select('id')
      .eq('date', date)
      .eq('time', slot)
      .neq('status', 'cancelled')
      .maybeSingle();

    if (conflict) {
      setLoading(false);
      toastService.show({ type: 'error', message: 'Slot Taken', description: 'Someone just booked this slot. Please pick another one.' });
      fetchBusySlots();
      return;
    }

    const { error } = await supabase.from('health_appointments').insert({
      residentid: profile.id,
      type: 'General Check-up',
      date,
      time: slot,
      location: 'Main Health Center',
      status: 'upcoming'
    });
    
    setLoading(false);
    if (!error) {
      // Award Karma
      const { KarmaService } = require('@core/services/karmaService');
      KarmaService.incrementKarma(profile.id, 10);
      
      messagingService.sendAppointmentReminder(profile.mobileNumber || '09XX-XXX-XXXX', 'General Check-up', slot);
      toastService.show({ type: 'success', message: 'Appointment Scheduled', description: 'We have received your schedule request.' });
      onBack();
    }
  };

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        <View style={styles.pageHeader}>
          <Text style={styles.pageTitle}>Health Portal</Text>
          <Text style={styles.pageSub}>SCHEDULE YOUR BARANGAY HEALTH CENTER VISIT</Text>
        </View>

        <View style={styles.heroCard}>
          <View style={styles.heroIconBg}>
            <Heart color="#6ffbbe" size={36} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.heroTitle}>Clinical Appointment</Text>
            <Text style={styles.heroSub}>Check-ups, vaccinations, and consultations at the Main Health Center.</Text>
          </View>
        </View>

        <Text style={styles.label}>SELECT DATE</Text>
        <View style={styles.datePicker}>
          <Calendar color="#00236f" size={20} />
          <Text style={styles.dateText}>{new Date(date).toLocaleDateString('en-US', { month: 'long', day: '2-digit', year: 'numeric' })}</Text>
        </View>

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <Text style={styles.label}>AVAILABLE TIME SLOTS</Text>
          {fetching && <ActivityIndicator size="small" color="#00236f" />}
        </View>

        <View style={styles.slotGrid}>
          {slots.map((s, i) => {
            const isBusy = busySlots.includes(s);
            return (
              <TouchableOpacity
                key={s}
                style={[
                  styles.slot, 
                  slot === s && styles.selectedSlot,
                  isBusy && styles.busySlot
                ]}
                onPress={() => !isBusy && setSlot(s)}
                disabled={isBusy || fetching}
                activeOpacity={0.8}
              >
                <Clock color={slot === s ? '#fff' : isBusy ? '#c5c5d3' : '#00236f'} size={16} />
                <Text style={[
                  styles.slotText, 
                  slot === s && styles.selectedSlotText,
                  isBusy && styles.busySlotText
                ]}>{s}</Text>
                {slot === s && <CheckCircle size={14} color="#6ffbbe" />}
                {isBusy && <Text style={styles.takenText}>TAKEN</Text>}
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.confirmBox}>
          <Text style={styles.confirmLabel}>SELECTED APPOINTMENT</Text>
          <Text style={styles.confirmValue}>{new Date(date).toLocaleDateString('en-US', { month: 'long', day: '2-digit', year: 'numeric' })} · {slot || '---'}</Text>
          <Text style={styles.confirmLoc}>📍 Main Health Center</Text>
        </View>

        <TouchableOpacity 
          style={[styles.submitBtn, (loading || !slot) && styles.disabledBtn]} 
          onPress={handleSubmit} 
          disabled={loading || !slot}
        >
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>Confirm Schedule</Text>}
        </TouchableOpacity>

      </ScrollView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fb' },
  scroll: { padding: 24, paddingBottom: 120 },
  pageHeader: { marginBottom: 24 },
  pageTitle: { fontSize: 24, fontWeight: '900', color: '#001d4a', letterSpacing: -0.5 },
  pageSub: { fontSize: 10, fontWeight: '800', color: '#757682', letterSpacing: 1.5, marginTop: 4 },
  heroCard: { backgroundColor: '#1e3a8a', padding: 24, borderRadius: 28, marginBottom: 32, flexDirection: 'row', alignItems: 'center', gap: 20, shadowColor: '#001d4a', shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.25, shadowRadius: 24, elevation: 8 },
  heroIconBg: { width: 64, height: 64, borderRadius: 20, backgroundColor: 'rgba(111, 251, 190, 0.15)', justifyContent: 'center', alignItems: 'center' },
  heroTitle: { fontSize: 18, fontWeight: '800', color: '#fff', marginBottom: 6 },
  heroSub: { fontSize: 12, color: 'rgba(255,255,255,0.7)', lineHeight: 18 },
  label: { fontSize: 10, fontWeight: '900', color: '#757682', letterSpacing: 1, marginBottom: 12, marginTop: 4 },
  datePicker: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', padding: 20, borderRadius: 20, marginBottom: 28, borderWidth: 1, borderColor: '#edeef0', gap: 12 },
  dateText: { fontSize: 16, color: '#191c1e', fontWeight: '700' },
  slotGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 28 },
  slot: { width: (width - 60) / 2, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 16, borderRadius: 20, backgroundColor: '#fff', borderWidth: 1, borderColor: '#edeef0', gap: 8 },
  selectedSlot: { backgroundColor: '#001d4a', borderColor: '#001d4a' },
  slotText: { color: '#444651', fontSize: 14, fontWeight: '700' },
  selectedSlotText: { color: '#fff', fontWeight: '900' },
  busySlot: { backgroundColor: '#f3f4f6', borderColor: '#e5e7eb', opacity: 0.8 },
  busySlotText: { color: '#c5c5d3' },
  takenText: { fontSize: 8, fontWeight: '900', color: '#ba1a1a', marginLeft: 'auto' },
  confirmBox: { backgroundColor: '#f0f3ff', borderRadius: 20, padding: 20, marginBottom: 24, borderWidth: 1, borderColor: '#dce4ff' },
  confirmLabel: { fontSize: 10, fontWeight: '900', color: '#757682', letterSpacing: 1, marginBottom: 8 },
  confirmValue: { fontSize: 18, fontWeight: '900', color: '#001d4a', marginBottom: 4 },
  confirmLoc: { fontSize: 13, color: '#444651', fontWeight: '600' },
  submitBtn: { backgroundColor: '#001d4a', height: 60, borderRadius: 20, justifyContent: 'center', alignItems: 'center', shadowColor: '#001d4a', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.25, shadowRadius: 20, elevation: 8 },
  disabledBtn: { opacity: 0.5 },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '900', letterSpacing: 0.5 },
});
