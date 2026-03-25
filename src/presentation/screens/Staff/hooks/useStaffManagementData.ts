import { useState, useEffect } from 'react';
import { Alert } from 'react-native';
import { supabase } from '@core/services/supabase';
import { messagingService } from '@core/services/MessagingService';
import { OfflineSyncService, QueuedRequest } from '@core/services/OfflineSyncService';
import { NotificationService } from '@core/services/NotificationService';
import { toastService } from '@core/services/toastService';
import { useAuth } from '@core/context/AuthContext';

export enum StaffModule {
  Home = 'home',
  Documents = 'documents',
  Verifications = 'verifications',
  Health = 'health',
  Inventory = 'inventory',
  Benefits = 'benefits',
  Market = 'market',
  Hearings = 'hearings',
  Analytics = 'analytics',
  Community = 'community',
  Emergency = 'emergency',
  Disaster = 'disaster',
}

export type HealthSubTab = 'appointments' | 'medicines' | 'records';

export const useStaffManagementData = () => {
  const { signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<StaffModule>(StaffModule.Home);
  const [profiles, setProfiles] = useState<any[]>([]);
  const [documents, setDocuments] = useState<any[]>([]);
  const [inventory, setInventory] = useState<any[]>([]);
  const [complaints, setComplaints] = useState<any[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [medicineRequests, setMedicineRequests] = useState<any[]>([]);
  const [healthRecords, setHealthRecords] = useState<any[]>([]);
  const [benefitApplications, setBenefitApplications] = useState<any[]>([]);
  const [marketplaceListings, setMarketplaceListings] = useState<any[]>([]);
  const [sosAlerts, setSosAlerts] = useState<any[]>([]);
  const [configs, setConfigs] = useState<any>(null);
  
  const [healthSubTab, setHealthSubTab] = useState<HealthSubTab>('appointments');
  const [selectedFileUrl, setSelectedFileUrl] = useState<string | null>(null);
  const [inventorySearch, setInventorySearch] = useState('');
  const [inventoryCategory, setInventoryCategory] = useState('All');
  
  const [selectedResident, setSelectedResident] = useState<any>(null);
  const [selectedDocument, setSelectedDocument] = useState<any>(null);
  const [selectedComplaint, setSelectedComplaint] = useState<any>(null);
  const [selectedLuponCase, setSelectedLuponCase] = useState<any>(null);
  const [showEmergency, setShowEmergency] = useState(false);
  const [showResponder, setShowResponder] = useState(false);
  const [unreadStaffCount, setUnreadStaffCount] = useState(0);
  const [queuedVerificationIds, setQueuedVerificationIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [
        { data: p },
        { data: d },
        { data: i },
        { data: c },
        { data: a },
        { data: m },
        { data: hr },
        { data: b },
        { data: ml },
        { data: sos },
        { data: config }
      ] = await Promise.all([
        supabase.from('profiles').select('*'),
        supabase.from('documents').select('*'),
        supabase.from('health_inventory').select('*'),
        supabase.from('lupon_complaints').select('*').order('created_at', { ascending: false }),
        supabase.from('health_appointments').select('*, profiles(fullname)').order('date', { ascending: true }),
        supabase.from('health_medicine_requests').select('*, health_inventory(item_name), profiles(fullname)').order('created_at', { ascending: false }),
        supabase.from('health_records').select('*, profiles(fullname)').order('created_at', { ascending: false }),
        supabase.from('benefit_applications').select('*, benefit_programs(name), profiles(fullname, mobilenumber)').order('created_at', { ascending: false }),
        supabase.from('marketplace_listings').select('*, profiles(fullname)').order('created_at', { ascending: false }),
        supabase.from('sos_alerts').select('*, profiles(fullname, mobilenumber)').order('created_at', { ascending: false }),
        supabase.from('barangay_configurations').select('*').single()
      ]);
      
      setProfiles(p || []);
      setDocuments(d || []);
      setInventory(i || []);
      setComplaints(c || []);
      setAppointments(a || []);
      setMedicineRequests(m || []);
      setHealthRecords(hr || []);
      setBenefitApplications(b || []);
      setMarketplaceListings(ml || []);
      setSosAlerts(sos || []);
      setConfigs(config || null);

      // Fetch offline queue to filter pending list
      const queue = await OfflineSyncService.getQueueByTable('verifications');
      const queuedIds = queue.map((req: QueuedRequest) => req.data.residentid).filter(id => !!id);
      setQueuedVerificationIds(queuedIds);
    } catch (e) {
      console.error('Fetch error:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    
    const staffSub = NotificationService.subscribe('STAFF-COMMAND', 'staff', (notif) => {
      setUnreadStaffCount(prev => prev + 1);
      toastService.show({ type: 'warning', title: 'New Request', message: notif.content });
      fetchData();
    });

    NotificationService.getNotifications('STAFF-COMMAND', 'staff').then(notifs => {
      setUnreadStaffCount(notifs.filter(n => !n.is_read).length);
    });

    return () => {
      staffSub.unsubscribe();
    };
  }, []);

  const handleUpdateMedicineRequest = async (id: string, status: string) => {
    const { error } = await supabase
      .from('health_medicine_requests')
      .update({ status })
      .eq('id', id);

    if (!error) {
      Alert.alert('Success', `Request marked as ${status}.`);
      
      const req = medicineRequests.find(r => r.id === id);
      if (req && req.profiles?.mobilenumber) {
        messagingService.sendMedicineStatusUpdate(
          req.profiles.mobilenumber,
          req.health_inventory?.item_name || 'medicine',
          status.toLowerCase() as any
        );
      }
      fetchData();
    } else {
      Alert.alert('Error', 'Failed to update request.');
    }
  };

  const handleRestock = async (itemId: string, currentQty: number) => {
    const newQty = currentQty + 50;
    const status = newQty > 50 ? 'Optimal' : 'Low Stock';
    
    try {
      const { error } = await supabase
        .from('health_inventory')
        .update({ quantity: newQty, status })
        .eq('id', itemId);

      if (error) throw error;
      Alert.alert('Success', 'Inventory updated (+50 units).');
      fetchData();
    } catch (e) {
      Alert.alert('Error', 'Failed to update inventory.');
    }
  };

  const handleUpdateBenefitStatus = async (id: string, status: string) => {
    const { error } = await supabase
      .from('benefit_applications')
      .update({ status })
      .eq('id', id);

    if (!error) {
      Alert.alert('Success', `Application ${status}.`);
      
      const app = benefitApplications.find(a => a.id === id);
      if (app && app.profiles?.mobilenumber) {
        messagingService.sendMedicineStatusUpdate(
          app.profiles.mobilenumber, 
          app.benefit_programs?.name || 'Benefit', 
          status.toLowerCase() as any
        );
      }
      fetchData();
    } else {
      Alert.alert('Error', 'Failed to update application.');
    }
  };

  const handleUpdateAppointment = async (id: string, status: string) => {
    const { error } = await supabase
      .from('health_appointments')
      .update({ status })
      .eq('id', id);

    if (!error) {
      Alert.alert('Success', `Appointment marked as ${status}.`);
      fetchData();
    } else {
      Alert.alert('Error', 'Failed to update appointment.');
    }
  };

  const handleStockAdjust = async (id: string, current: number, delta: number) => {
    const newQty = Math.max(0, current + delta);
    const { error } = await supabase.from('health_inventory').update({ quantity: newQty }).eq('id', id);
    if (!error) fetchData();
  };

  const handleUpdateListingStatus = async (id: string, status: string) => {
    const { error } = await supabase
      .from('marketplace_listings')
      .update({ status })
      .eq('id', id);

    if (error) {
      Alert.alert('Error', 'Failed to update listing.');
    } else {
      fetchData();
    }
  };

  const handleDeleteListing = async (id: string) => {
    Alert.alert("Confirm Deletion", "Are you sure you want to permanently remove this listing?", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: async () => {
          const { error } = await supabase.from('marketplace_listings').delete().eq('id', id);
          if (error) {
            Alert.alert('Error', 'Failed to delete listing.');
          } else {
            fetchData();
          }
        }
      }
    ]);
  };

  const pendingVerifications = profiles.filter((p: any) => !p.is_verified && !queuedVerificationIds.includes(p.id));
  const pendingDocs = documents.filter((d: any) => d.status === 'pending');
  const pendingBenefits = benefitApplications.filter((a: any) => a.status === 'Applied');

  const filteredInventory = inventory.filter(item => {
    const nameMatch = (item.item_name || '').toLowerCase().includes(inventorySearch.toLowerCase());
    const categoryMatch = inventoryCategory === 'All' || (item.category === inventoryCategory);
    return nameMatch && categoryMatch;
  });

  const lowStockItems = inventory.filter(i => i.quantity < (i.min_stock || 20));

  return {
    activeTab, setActiveTab,
    profiles, documents, inventory, complaints, appointments, medicineRequests, healthRecords, benefitApplications, marketplaceListings, sosAlerts, configs,
    healthSubTab, setHealthSubTab,
    selectedFileUrl, setSelectedFileUrl,
    inventorySearch, setInventorySearch,
    inventoryCategory, setInventoryCategory,
    selectedResident, setSelectedResident,
    selectedDocument, setSelectedDocument,
    selectedComplaint, setSelectedComplaint,
    selectedLuponCase, setSelectedLuponCase,
    showEmergency, setShowEmergency,
    showResponder, setShowResponder,
    unreadStaffCount,
    loading,
    fetchData,
    signOut,
    handleUpdateMedicineRequest,
    handleRestock,
    handleUpdateBenefitStatus,
    handleUpdateAppointment,
    handleStockAdjust,
    handleUpdateListingStatus,
    handleDeleteListing,
    pendingVerifications,
    pendingDocs,
    pendingBenefits,
    filteredInventory,
    lowStockItems
  };
};
