import { supabase } from './supabase';

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  content: string;
  type: 'appointment' | 'document' | 'benefit' | 'health' | 'lupon' | 'verification' | 'profile' | 'system';
  priority: 'low' | 'normal' | 'high' | 'urgent';
  is_read: boolean;
  metadata: any;
  role: 'resident' | 'staff';
  created_at: string;
}

export const NotificationService = {
  async getNotifications(userId: string, role: 'resident' | 'staff' = 'resident', appOnly: boolean = false) {
    try {
      let query = supabase
        .from('notifications')
        .select('*')
        .eq('role', role);
      
      if (role === 'resident') {
        query = query.eq('user_id', userId);
      }
      
      const { data, error } = await query.order('created_at', { ascending: false });
      
      if (error) {
        if (error.message.includes("Could not find the table 'public.notifications'")) {
           console.info("Info: Notifications table not yet created. Please run schema/notifications.sql via Supabase Editor.");
           return [];
        }
        throw error;
      }
      let notifications = (data || []) as Notification[];

      if (appOnly) {
        // Filter out transactions/services: document, appointment, benefit, health, lupon
        // Keep: system, verification, profile, news/projects (via metadata/title)
        notifications = notifications.filter(n => 
          ['system', 'verification', 'profile'].includes(n.type) ||
          n.title.toLowerCase().includes('news') ||
          n.title.toLowerCase().includes('project') ||
          n.title.toLowerCase().includes('announcement')
        );
      }

      return notifications;
    } catch (e: any) {
      if (!e.message.includes("Could not find the table 'public.notifications'")) {
        console.warn("Notifications table fetch error:", e.message);
      }
      return [];
    }
  },

  async markAsRead(id: string) {
    try {
      const { error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('id', id);
      
      if (error) throw error;
    } catch (e: any) {
      console.warn("Notifications markAsRead error:", e.message);
    }
  },

  async markAllAsRead(userId: string, role: 'resident' | 'staff' = 'resident') {
    try {
      const { error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('user_id', userId)
        .eq('role', role);
      
      if (error) throw error;
    } catch (e: any) {
      console.warn("Notifications markAllAsRead error:", e.message);
    }
  },

  subscribe(userId: string, role: 'resident' | 'staff', onUpdate: (notif: Notification) => void) {
    return supabase
      .channel(`notifications-${userId}-${role}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `role=eq.${role}`
        },
        (payload) => {
          const newNotif = payload.new as Notification;
          if (role === 'staff' || newNotif.user_id === userId) {
            onUpdate(newNotif);
          }
        }
      )
      .subscribe();
  },

  async sendNotification(userId: string, title: string, content: string, type: Notification['type'] = 'system', priority: Notification['priority'] = 'normal', role: Notification['role'] = 'resident', metadata: any = {}) {
    try {
      const { error } = await supabase
        .from('notifications')
        .insert({
          user_id: userId,
          title,
          content,
          type,
          priority,
          role,
          metadata,
          is_read: false
        });
      
      if (error) throw error;
    } catch (e: any) {
      console.warn("Notifications sendNotification error:", e.message);
    }
  }
};
