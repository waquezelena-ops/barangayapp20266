import { useState, useEffect, useCallback, useRef } from "react";
import { Animated, Vibration, Alert } from "react-native";
import { supabase } from "@core/services/supabase";
import * as Notifications from "expo-notifications";
import { useAuth } from "@core/context/AuthContext";
import { toastService } from "@core/services/toastService";
import { NotificationService, Notification as AppNotification } from "@core/services/NotificationService";

export function useDashboardData() {
  const {
    user,
    profile,
    refreshProfile,
    signOut,
    enableBiometrics,
    disableBiometrics,
    trustThisDevice,
    biometricEnabled,
    isDeviceTrusted,
  } = useAuth();

  const isSuperResident = profile?.role === "admin";
  const [activeTab, setActiveTab] = useState<"home" | "services" | "market" | "settings" | "benefits">("home");
  const [activeSubView, setActiveSubView] = useState<string | null>(null);
  const [activeServicesSubView, setActiveServicesSubView] = useState<"request" | "health" | "lupon" | "alerts" | "sos_feed" | null>(null);

  // Animation States
  const scrollY = useRef(new Animated.Value(0)).current;
  const homeAnim = useRef(new Animated.Value(0)).current;
  const homeBentoAnim = useRef(new Animated.Value(0)).current;
  const homeSosAnim = useRef(new Animated.Value(0)).current;

  // Data States
  const [documents, setDocuments] = useState<any[]>([]);
  const [queuedItems, setQueuedItems] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadNotifCount, setUnreadNotifCount] = useState(0);
  const [stuckCount, setStuckCount] = useState(0);
  const [latestVerification, setLatestVerification] = useState<any>(null);
  const [nextAppointment, setNextAppointment] = useState<any>(null);
  const [luponCases, setLuponCases] = useState<any[]>([]);

  const [communityAlerts, setCommunityAlerts] = useState<any[]>([]);
  const [barangayNews, setBarangayNews] = useState<any[]>([]);
  const [communityProjects, setCommunityProjects] = useState<any[]>([]);
  const [skProjects, setSKProjects] = useState<any[]>([]);
  const [greenCornerPosts, setGreenCornerPosts] = useState<any[]>([]);
  const [benefits, setBenefits] = useState<any[]>([]);
  const [userApplications, setUserApplications] = useState<Record<string, boolean>>({});

  // UI States
  const [refreshing, setRefreshing] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showDocDetailModal, setShowDocDetailModal] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<any>(null);
  const [showHealthDetailModal, setShowHealthDetailModal] = useState(false);
  const [selectedHealthAppt, setSelectedHealthAppt] = useState<any>(null);
  const [showLuponDetailModal, setShowLuponDetailModal] = useState(false);
  const [selectedLuponCase, setSelectedLuponCase] = useState<any>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [showVerificationRequiredModal, setShowVerificationRequiredModal] = useState(false);
  const [showDisasterPortal, setShowDisasterPortal] = useState(false);
  const [showSOSCategory, setShowSOSCategory] = useState(false);
  const [selectedSOSCategory, setSelectedSOSCategory] = useState<string | null>(null);
  const [showSOSDispatchModal, setShowSOSDispatchModal] = useState(false);
  const [sosLoading, setSosLoading] = useState(false);
  const [activeSOS, setActiveSOS] = useState<any>(null);
  const [showVerifiedSuccess, setShowVerifiedSuccess] = useState(false);
  const [loadingBenefits, setLoadingBenefits] = useState(false);

  const getLocation = async (): Promise<{ coords: { latitude: number; longitude: number } } | null> => {
    return null;
  };

  const animateEntrance = () => {
    homeAnim.setValue(0);
    homeBentoAnim.setValue(0);
    homeSosAnim.setValue(0);

    Animated.stagger(150, [
      Animated.timing(homeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(homeBentoAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(homeSosAnim, {
        toValue: 1,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const fetchDocuments = async () => {
    if (!profile) return;
    const { data } = await supabase
      .from("documents")
      .select("*")
      .eq("residentid", profile.id)
      .order("created_at", { ascending: false });

    if (data) setDocuments(data);
  };

  const fetchLatestVerification = async () => {
    if (!profile) return;
    const { data } = await supabase
      .from("verifications")
      .select("*")
      .eq("residentid", profile.id)
      .order("created_at", { ascending: false })
      .limit(1);

    if (data && data.length > 0) {
      setLatestVerification(data[0]);
    }
  };

  const fetchNextAppointment = async () => {
    if (!profile) return;
    const { data } = await supabase
      .from("health_appointments")
      .select("*")
      .eq("residentid", profile.id)
      .gte("date", new Date().toISOString().split("T")[0])
      .order("date", { ascending: true })
      .limit(1);

    if (data && data.length > 0) setNextAppointment(data[0]);
  };

  const fetchLuponCases = async () => {
    if (!profile) return;
    const { data } = await supabase
      .from("lupon_cases")
      .select("*")
      .eq("complainant_id", profile.id)
      .order("created_at", { ascending: false });

    if (data) setLuponCases(data);
  };


  const fetchPersonalNotifications = async () => {
    if (!profile?.id) return;
    try {
      const data = await NotificationService.getNotifications(profile.id, "resident");
      setNotifications(data);
      setUnreadNotifCount(data.filter((n: any) => !n.is_read).length);
    } catch (e) {
      console.error("[Dashboard] Personal Notifications Error:", e);
    }
  };

  const fetchCommunityData = async () => {
    const [alerts, news, cProjects, sProjects, green] = await Promise.all([
      supabase.from("community_alerts").select("*").order("created_at", { ascending: false }).limit(5),
      supabase.from("barangay_news").select("*").order("created_at", { ascending: false }).limit(5),
      supabase.from("community_projects").select("*").order("created_at", { ascending: false }).limit(3),
      supabase.from("sk_projects").select("*").order("created_at", { ascending: false }).limit(3),
      supabase.from("green_corner").select("*").order("created_at", { ascending: false }).limit(3),
    ]);

    if (alerts.data) setCommunityAlerts(alerts.data);
    if (news.data) setBarangayNews(news.data);
    if (cProjects.data) setCommunityProjects(cProjects.data);
    if (sProjects.data) setSKProjects(sProjects.data);
    if (green.data) setGreenCornerPosts(green.data);
  };

  const fetchActiveSOS = async () => {
    if (!profile) return;
    const { data } = await supabase
      .from("sos_alerts")
      .select("*")
      .eq("residentid", profile.id)
      .eq("status", "active")
      .limit(1);

    if (data && data.length > 0) setActiveSOS(data[0]);
    else setActiveSOS(null);
  };

  const fetchQueuedItems = async () => {
    const queue = await require("@core/services/OfflineSyncService").OfflineSyncService.getQueue();
    if (queue) {
      const formatted = queue.map((q: any) => ({
        ...q.data,
        table: q.table,
        queuedAt: q.queuedAt,
        status: "syncing",
        isOffline: true,
      }));
      setQueuedItems(formatted);
    }
  };

  const fetchBenefits = async () => {
    setLoadingBenefits(true);
    const { data } = await supabase
      .from("benefit_programs")
      .select("*")
      .eq("status", "active")
      .order("created_at", { ascending: false });

    if (data) setBenefits(data);
    setLoadingBenefits(false);
  };

  const fetchUserApplications = async () => {
    if (!profile) return;
    const { data } = await supabase
      .from("benefit_applications")
      .select("program_id")
      .eq("residentid", profile.id);

    if (data) {
      const apps: Record<string, boolean> = {};
      data.forEach((app) => (apps[app.program_id] = true));
      setUserApplications(apps);
    }
  };

  const loadInitialData = async () => {
    fetchDocuments();
    fetchLatestVerification();
    fetchNextAppointment();
    fetchLuponCases();

    fetchCommunityData();
    fetchActiveSOS();
    fetchQueuedItems();
    fetchPersonalNotifications();
  };

  useEffect(() => {
    if (user && profile) {
      loadInitialData();
      animateEntrance();

      // Real-time subscriptions for status updates
      const docSub = supabase
        .channel(`docs-${profile.id}`)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'documents', filter: `residentid=eq.${profile.id}` }, () => fetchDocuments())
        .subscribe();
      
      const healthSub = supabase
        .channel(`health-${profile.id}`)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'health_appointments', filter: `residentid=eq.${profile.id}` }, () => fetchNextAppointment())
        .subscribe();

      const luponSub = supabase
        .channel(`lupon-${profile.id}`)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'lupon_cases', filter: `complainant_id=eq.${profile.id}` }, () => fetchLuponCases())
        .subscribe();


      const notifSub = NotificationService.subscribe(profile.id, "resident", (newNotif) => {
        setNotifications(prev => [newNotif as any, ...prev]);
        setUnreadNotifCount(prev => prev + 1);
        
        // Trigger local push notification
        try {
          Notifications.scheduleNotificationAsync({
            content: {
              title: (newNotif as any).title || "New Message",
              body: (newNotif as any).message || "You have a new notification from the Barangay.",
              data: { data: newNotif },
            },
            trigger: null,
          });
        } catch (e) {
          console.log("Local notification failed (Expo Go limitation).");
        }
      });

      return () => {
        supabase.removeChannel(docSub);
        supabase.removeChannel(healthSub);
        supabase.removeChannel(luponSub);
        notifSub.unsubscribe();
      };
    }
  }, [user, profile]);

  useEffect(() => {
    if (activeTab === "benefits") {
      fetchBenefits();
      fetchUserApplications();
    }
  }, [activeTab]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadInitialData();
    await refreshProfile();
    setRefreshing(false);
  }, [profile, refreshProfile]);

  const handleSOSDispatch = async (bypassLoading = false) => {
    if (!profile || !selectedSOSCategory) return;

    if (!bypassLoading) {
      setSosLoading(true);
      setShowSOSDispatchModal(true);
      await new Promise((resolve) => setTimeout(resolve, 3000));
      setSosLoading(false);
      return;
    }

    try {
      const location = await getLocation();
      const { error } = await supabase.from("sos_alerts").insert({
        residentid: profile.id,
        category: selectedSOSCategory,
        location: location
          ? {
              latitude: location.coords.latitude,
              longitude: location.coords.longitude,
            }
          : null,
        status: "active",
        location_address: profile.address
          ? typeof profile.address === "object"
            ? `${profile.address.street}, ${profile.address.barangay}`
            : profile.address
          : "Home Address",
      });

      if (error) throw error;

      Vibration.vibrate([0, 100, 100, 100]);
      setShowSOSDispatchModal(false);
      setShowSOSCategory(false);
      toastService.show({
        type: "success",
        title: "SOS DISPATCHED",
        message: "Stay calm. Help is on the way.",
      });
      fetchActiveSOS();
    } catch (e) {
      Alert.alert("SOS ERROR", "Could not connect to emergency services. Please call the hotline directly.");
    }
  };

  const handleApplyBenefit = async (programId: string, title: string) => {
    if (!profile) return;
    try {
      const { error } = await supabase.from("benefit_applications").insert({
        program_id: programId,
        residentid: profile.id,
        status: "pending",
      });

      if (error) {
        if (error.code === "23505") {
          toastService.show({
            message: "You have already applied for this program.",
            type: "warning",
          });
        } else {
          throw error;
        }
      } else {
        toastService.show({
          message: `Application for ${title} submitted successfully!`,
          type: "success",
        });
        fetchUserApplications();
      }
    } catch (e: any) {
      Alert.alert("Error", "Failed to submit application. Please try again.");
    }
  };

  const checkVerification = (callback: () => void) => {
    if (profile?.status === "unverified") {
      setShowVerificationRequiredModal(true);
      return;
    }
    callback();
  };

  return {
    user,
    profile,
    refreshProfile,
    signOut,
    enableBiometrics,
    disableBiometrics,
    trustThisDevice,
    biometricEnabled,
    isDeviceTrusted,
    isSuperResident,
    activeTab,
    setActiveTab: (tab: "home" | "services" | "market" | "settings" | "benefits") => {
      setActiveTab(tab);
      setActiveSubView(null);
      setActiveServicesSubView(null);
    },
    activeSubView,
    setActiveSubView,
    activeServicesSubView,
    setActiveServicesSubView,
    scrollY,
    homeAnim,
    homeBentoAnim,
    homeSosAnim,
    documents,
    queuedItems,
    notifications,
    setNotifications,
    unreadNotifCount,
    stuckCount,
    latestVerification,
    nextAppointment,
    luponCases,

    communityAlerts,
    barangayNews,
    communityProjects,
    skProjects,
    greenCornerPosts,
    benefits,
    userApplications,
    refreshing,
    onRefresh,
    showStatusModal,
    setShowStatusModal,
    showSettingsModal,
    setShowSettingsModal,
     showDocDetailModal,
    setShowDocDetailModal,
    selectedDoc,
    setSelectedDoc,
    showHealthDetailModal,
    setShowHealthDetailModal,
    selectedHealthAppt,
    setSelectedHealthAppt,
    showLuponDetailModal,
    setShowLuponDetailModal,
    selectedLuponCase,
    setSelectedLuponCase,
    profileLoading,
    setProfileLoading,
    showVerificationRequiredModal,
    setShowVerificationRequiredModal,
    showDisasterPortal,
    setShowDisasterPortal,
    showSOSCategory,
    setShowSOSCategory,
    selectedSOSCategory,
    setSelectedSOSCategory,
    showSOSDispatchModal,
    setShowSOSDispatchModal,
    sosLoading,
    activeSOS,
    showVerifiedSuccess,
    setShowVerifiedSuccess,
    loadingBenefits,
    handleSOSDispatch,
    handleApplyBenefit,
    fetchDocuments,
    checkVerification,
  };
}
