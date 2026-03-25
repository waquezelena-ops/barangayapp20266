import React from "react";
import { View, Text, TouchableOpacity, Image, StyleSheet } from "react-native";
import { Bell, UserCircle, ShieldCheck, ShieldX } from "lucide-react-native";
import { BlurView } from "expo-blur";

interface DashboardHeaderProps {
  profile: any;
  unreadNotifCount: number;
  stuckCount: number;
  onNotificationPress: () => void;
  onProfilePress: () => void;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  profile,
  unreadNotifCount,
  stuckCount,
  onNotificationPress,
  onProfilePress,
}) => {
  return (
    <View style={styles.header}>
      <BlurView intensity={80} style={StyleSheet.absoluteFill} tint="light" />
      <View style={styles.headerLeft}>
        <View style={styles.logoContainer}>
          <Image
            source={require("@assets/logo_official.png")}
            style={styles.barangayLogo}
          />
        </View>
        <View>
          <Text style={styles.headerBranding}>Sun Valley</Text>
          <Text style={styles.headerAppTitle}>BARANGAY HUB</Text>
        </View>
      </View>

      <View style={styles.headerRight}>
        <TouchableOpacity
          style={styles.headerNotificationBtn}
          onPress={onNotificationPress}
        >
          <Bell size={18} color="#001d4a" />
          {(stuckCount > 0 || unreadNotifCount > 0) && (
            <View style={styles.notificationDot} />
          )}
        </TouchableOpacity>

        <TouchableOpacity style={styles.userCard} onPress={onProfilePress}>
          <View style={styles.avatarBtn}>
            {profile?.avatar_url ? (
              <Image
                source={{ uri: profile.avatar_url }}
                style={styles.headerAvatar}
              />
            ) : (
              <UserCircle size={24} color="#00236f" />
            )}
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.userName}>
              {profile?.firstName ||
                profile?.fullName?.split(" ")[0] ||
                "Resident"}
            </Text>
            <View style={styles.roleBadge}>
              <Text style={styles.roleText}>RESIDENT</Text>
              {profile?.status === "verified" ? (
                <ShieldCheck size={9} color="#007a5e" />
              ) : (
                <ShieldX size={9} color="#ba1a1a" />
              )}
            </View>
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    height: 72,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    backgroundColor: "rgba(255,255,255,0.75)",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.5)",
    overflow: 'hidden'
  },
  headerLeft: { flexDirection: "row", alignItems: "center", gap: 10 },
  logoContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    overflow: "hidden",
    backgroundColor: "#f0f3ff",
    padding: 4,
    justifyContent: "center",
    alignItems: "center",
  },
  barangayLogo: { width: 24, height: 24, resizeMode: "contain" },
  headerBranding: {
    fontSize: 8,
    fontWeight: "900",
    color: "#757682",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  headerAppTitle: { fontSize: 14, fontWeight: "900", color: "#001d4a" },
  headerRight: { flexDirection: "row", alignItems: "center", gap: 8 },
  headerNotificationBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: "#f8f9fb",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#eff0f2",
  },
  notificationDot: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#ba1a1a",
    borderWidth: 1.5,
    borderColor: "#fff",
  },
  userCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "rgba(255,255,255,0.8)",
    padding: 4,
    paddingRight: 10,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.5)",
    shadowColor: "#00236f",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2
  },
  userInfo: { alignItems: "flex-start", gap: 1 },
  userName: {
    fontSize: 12,
    fontWeight: "800",
    color: "#00236f",
    letterSpacing: -0.2,
  },
  roleBadge: { flexDirection: "row", alignItems: "center", gap: 4 },
  roleText: {
    fontSize: 7,
    fontWeight: "900",
    color: "#757682",
    letterSpacing: 0.5,
  },
  avatarBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    overflow: "hidden",
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
  },
  headerAvatar: { width: "100%", height: "100%", resizeMode: "cover" },
});
