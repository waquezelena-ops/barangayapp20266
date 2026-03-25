import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Dimensions, Platform } from "react-native";
import { Home as HomeIcon, LayoutGrid, ShoppingBag, Gift, User, Lock } from "lucide-react-native";
import { BlurView } from "expo-blur";
import * as Animatable from "react-native-animatable";

const { width } = Dimensions.get("window");

interface DashboardBottomNavProps {
  activeTab: "home" | "services" | "market" | "benefits" | "settings";
  setActiveTab: (tab: any) => void;
  profile: any;
}

export const DashboardBottomNav: React.FC<DashboardBottomNavProps> = ({
  activeTab,
  setActiveTab,
  profile,
}) => {
  const navItems = [
    { id: "home", label: "HOME", icon: HomeIcon },
    { id: "services", label: "SERVICES", icon: LayoutGrid },
    { id: "market", label: "MARKET", icon: ShoppingBag },
    { id: "benefits", label: "BENEFITS", icon: Gift },
    { id: "settings", label: "ACCOUNT", icon: User },
  ];
  return (
    <View style={styles.navContainer}>
      <BlurView intensity={80} tint="light" style={StyleSheet.absoluteFill} />
      <View style={styles.bottomNav}>
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        const isLocked = (item.id === "services" || item.id === "market" || item.id === "benefits") && profile?.status === "unverified";

        return (
          <TouchableOpacity
            key={item.id}
            style={[styles.navItem, isActive && styles.navActive]}
            onPress={() => setActiveTab(item.id)}
          >
            <Icon
              size={20}
              color={isActive ? "#00236f" : "#757682"}
              strokeWidth={isActive ? 2.5 : 2}
            />
            <Text
              style={[
                styles.navLabel,
                { color: isActive ? "#00236f" : "#757682" },
              ]}
            >
              {item.label}
            </Text>
            {isLocked && (
              <View style={styles.navLock}>
                <Lock size={8} color="#ba1a1a" />
              </View>
            )}
          </TouchableOpacity>
        );
      })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  navContainer: {
    position: "absolute",
    bottom: 24,
    left: 20,
    right: 20,
    height: 76,
    borderRadius: 38,
    backgroundColor: "rgba(255,255,255,0.85)",
    zIndex: 100,
    shadowColor: "#001d4a",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 20,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.5)",
    overflow: 'hidden'
  },
  bottomNav: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  navItem: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 2,
    minWidth: (width - 48) / 5,
  },
  navActive: { backgroundColor: "rgba(0,35,111,0.08)" },
  navLabel: { fontSize: 8, fontWeight: "900", letterSpacing: 0.8, marginTop: 4 },
  navLock: {
    position: "absolute",
    top: 4,
    right: 8,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#ffdad6",
    justifyContent: "center",
    alignItems: "center",
  },
});
