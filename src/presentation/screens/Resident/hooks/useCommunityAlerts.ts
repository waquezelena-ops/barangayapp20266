import { useState, useRef, useEffect } from 'react';
import { Animated, Alert } from 'react-native';
import { supabase } from '@core/services/supabase';
import { messagingService } from '@core/services/MessagingService';
import { NotificationService, Notification } from '@core/services/NotificationService';

export function useCommunityAlerts(profile: any, alerts: any[]) {
  const [activeTab, setActiveTab] = useState<'feed' | 'personal'>('feed');
  const [personalNotifs, setPersonalNotifs] = useState<Notification[]>([]);
  const [loadingNotifs, setLoadingNotifs] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 80, friction: 10, useNativeDriver: true }),
    ]).start();

    if (activeTab === 'personal') {
      fetchNotifications();
    }
  }, [activeTab]);

  const fetchNotifications = async () => {
    if (!profile) return;
    setLoadingNotifs(true);
    try {
      const data = await NotificationService.getNotifications(profile.id, 'resident');
      setPersonalNotifs(data);
    } catch (e) {
      console.error('Fetch notifs error:', e);
    } finally {
      setLoadingNotifs(false);
    }
  };

  const handleSOS = async (cat: any) => {
    if (!profile || submitting) return;
    setSubmitting(true);
    try {
      const { error } = await supabase.from('sos_alerts').insert({
        residentid: profile.id,
        category: cat.id,
        location_address: typeof profile.address === 'string' ? profile.address : 'Resident Home',
        status: 'active'
      });
      if (!error) {
        messagingService.sendSOSAlert(profile.fullName, cat.title, ['STAFF-01', 'STAFF-02']);
        Alert.alert('SOS DISPATCHED', 'Your emergency report has been logged. Responders are being notified.');
      } else {
        Alert.alert('ERROR', 'Failed to dispatch SOS. Please try again or call emergency numbers directly.');
      }
    } catch {
      Alert.alert('ERROR', 'Connection failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const markRead = async (id: string) => {
    try {
      await NotificationService.markAsRead(id);
      setPersonalNotifs(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
    } catch (e) {
      console.error('Mark read error:', e);
    }
  };

  return {
    activeTab, setActiveTab, personalNotifs, setPersonalNotifs, 
    loadingNotifs, submitting, fadeAnim, slideAnim,
    fetchNotifications, handleSOS, markRead
  };
}
