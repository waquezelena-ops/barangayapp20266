import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from "react-native";
import {
  FolderOpen,
  Activity,
  ShieldAlert as SOS,
  Bell,
  ChevronRight,
  Lock,
  ShoppingBag,
} from "lucide-react-native";
import * as Animatable from "react-native-animatable";
import DocumentRequest from "@presentation/screens/Resident/DocumentRequest";
import CommunityAlerts from "@presentation/screens/Resident/CommunityAlerts";
// @ts-ignore
import SOSFeed from "@presentation/screens/Resident/SOSFeed";
import Marketplace from "@presentation/screens/Resident/Marketplace";

interface DashboardServicesProps {
  activeServicesSubView: "request" | "health" | "lupon" | "alerts" | "sos_feed" | null;
  communityAlerts: any[];
  profile: any;
  setActiveServicesSubView: (view: any) => void;
  checkVerification: (callback: () => void) => void;
}

export const DashboardServices: React.FC<DashboardServicesProps> = ({
  activeServicesSubView,
  communityAlerts,
  profile,
  setActiveServicesSubView,
  checkVerification,
}) => {
  if (activeServicesSubView === "request")
    return (
      <View style={{ flex: 1 }}>
        <DocumentRequest
          onBack={() => setActiveServicesSubView(null)}
          initialMode="documents"
          hideFeatureSwitcher={true}
          hideHeader={true}
        />
      </View>
    );
  if (activeServicesSubView === "health")
    return (
      <View style={{ flex: 1 }}>
        <DocumentRequest
          onBack={() => setActiveServicesSubView(null)}
          initialMode="health"
          hideFeatureSwitcher={true}
          hideHeader={true}
        />
      </View>
    );
  if (activeServicesSubView === "lupon")
    return (
      <View style={{ flex: 1 }}>
        <DocumentRequest
          onBack={() => setActiveServicesSubView(null)}
          initialMode="lupon"
          hideFeatureSwitcher={true}
          hideHeader={true}
        />
      </View>
    );
  if (activeServicesSubView === "alerts")
    return (
      <View style={{ flex: 1 }}>
        <CommunityAlerts
          onBack={() => setActiveServicesSubView(null)}
          alerts={communityAlerts}
          hideHeader={true}
        />
      </View>
    );
  if (activeServicesSubView === "sos_feed")
    return (
      <View style={{ flex: 1 }}>
        <SOSFeed onBack={() => setActiveServicesSubView(null)} hideHeader={true} />
      </View>
    );

  const serviceItems = [
    {
      id: "request",
      label: "Document Hub",
      sub: "Clearances, IDs, Permits",
      icon: FolderOpen,
      color: "#00236f",
      bg: "#e8edff",
      locked: profile?.status === "unverified",
    },
    {
      id: "health",
      label: "Health Portal",
      sub: "Book appointments & records",
      icon: Activity,
      color: "#00714d",
      bg: "#e6fcf5",
      locked: profile?.status === "unverified",
    },
    {
      id: "lupon",
      label: "Lupon / Mediation",
      sub: "File complaints & hearings",
      icon: SOS,
      color: "#ba1a1a",
      bg: "#ffdad6",
      locked: profile?.status === "unverified",
    },
    {
      id: "alerts",
      label: "Alerts & News",
      sub: "Community announcements",
      icon: Bell,
      color: "#d46b08",
      bg: "#fff7e6",
      locked: false,
    },
    {
      id: "sos_feed",
      label: "SOS Feed",
      sub: "Live emergency dispatch log",
      icon: SOS,
      color: "#5c0008",
      bg: "#ffdad6",
      locked: false,
    },
  ];

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[styles.tabContent, { paddingBottom: 120 }]}
    >
      <View style={styles.servicesHeader}>
        <Text style={styles.servicesTitle}>Government Services</Text>
        <Text style={styles.servicesSub}>SELECT A SERVICE TO GET STARTED</Text>
      </View>

      {serviceItems.map((item, index) => {
        const Icon = item.icon;
        return (
          <Animatable.View
            key={item.id}
            animation="fadeInLeft"
            delay={index * 100}
            duration={500}
          >
            <TouchableOpacity
              style={[
                styles.serviceRow,
                item.locked && styles.serviceRowLocked,
              ]}
              onPress={() =>
                item.locked
                  ? checkVerification(() => {})
                  : setActiveServicesSubView(item.id as any)
              }
              activeOpacity={item.locked ? 1 : 0.7}
              disabled={item.locked}
            >
              <View style={[styles.serviceIconBg, { backgroundColor: item.bg }]}>
                <Icon size={24} color={item.color} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.serviceLabel}>{item.label}</Text>
                <Text style={styles.serviceSub}>{item.sub}</Text>
              </View>
              {item.locked ? (
                <View style={styles.serviceLock}>
                  <Lock size={14} color="#ba1a1a" />
                </View>
              ) : (
                <View style={styles.serviceArrow}>
                  <ChevronRight size={16} color="#c5c5d3" />
                </View>
              )}
            </TouchableOpacity>
          </Animatable.View>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  tabContent: { paddingHorizontal: 24, paddingTop: 20 },
  servicesHeader: { marginBottom: 24 },
  servicesTitle: {
    fontSize: 24,
    fontWeight: "900",
    color: "#001d4a",
    marginBottom: 4,
  },
  servicesSub: {
    fontSize: 10,
    fontWeight: "900",
    color: "#757682",
    letterSpacing: 1,
  },
  serviceRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 22,
    padding: 18,
    marginBottom: 14,
    gap: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
  },
  serviceRowLocked: { opacity: 0.6, backgroundColor: "#f8f9fb" },
  serviceIconBg: {
    width: 52,
    height: 52,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  serviceLabel: {
    fontSize: 16,
    fontWeight: "800",
    color: "#191c1e",
    marginBottom: 3,
  },
  serviceSub: { fontSize: 12, color: "#757682", fontWeight: "600" },
  serviceArrow: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: "#f8f9fb",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#eff0f2",
  },
  serviceLock: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: "#fff1f0",
    justifyContent: "center",
    alignItems: "center",
  },
});
