import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import {
  Gift,
  Briefcase,
  GraduationCap,
  Heart,
  Info,
  ArrowRight,
  Check,
} from "lucide-react-native";
import * as Animatable from "react-native-animatable";
import { toastService } from "@core/services/toastService";

interface DashboardBenefitsProps {
  loadingBenefits: boolean;
  benefits: any[];
  userApplications: Record<string, boolean>;
  profile: any;
  handleApplyBenefit: (programId: string, title: string) => Promise<void>;
}

export const DashboardBenefits: React.FC<DashboardBenefitsProps> = ({
  loadingBenefits,
  benefits,
  userApplications,
  profile,
  handleApplyBenefit,
}) => {
  if (loadingBenefits) {
    return (
      <View
        style={[
          styles.tabContent,
          {
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            paddingTop: 100,
          },
        ]}
      >
        <ActivityIndicator size="large" color="#001d4a" />
        <Text style={[styles.emptySub, { marginTop: 12 }]}>
          Loading available benefits...
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[styles.tabContent, { paddingBottom: 120 }]}
    >
      <View style={styles.servicesHeader}>
        <Text style={styles.servicesTitle}>Barangay Benefits</Text>
        <Text style={styles.servicesSub}>
          PROGRAMS & ASSISTANCE AVAILABLE FOR YOU
        </Text>
      </View>

      {benefits.length === 0 ? (
        <View style={[styles.emptyState, { marginTop: 40 }]}>
          <View style={styles.emptyIconBox}>
            <Gift size={40} color="#757682" />
          </View>
          <Text style={styles.emptyTitle}>No Programs Active</Text>
          <Text style={styles.emptySub}>
            Check back later for new community benefits and assistance programs.
          </Text>
        </View>
      ) : (
        benefits.map((benefit, index) => (
          <Animatable.View
            key={benefit.id}
            animation="fadeInUp"
            delay={index * 100}
            duration={600}
          >
            <TouchableOpacity key={benefit.id} style={styles.benefitCard}>
              <View style={styles.benefitHeader}>
                <View
                  style={[
                    styles.benefitIconBox,
                    {
                      backgroundColor:
                        benefit.category === "Work"
                          ? "#fff7e6"
                          : benefit.category === "Education"
                            ? "#e6f7ff"
                            : "#f6ffed",
                    },
                  ]}
                >
                  {benefit.category === "Work" ? (
                    <Briefcase size={24} color="#fa8c16" />
                  ) : benefit.category === "Education" ? (
                    <GraduationCap size={24} color="#1890ff" />
                  ) : (
                    <Heart size={24} color="#52c41a" />
                  )}
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.benefitBadgeRow}>
                    <Text style={styles.benefitProvider}>{benefit.provider}</Text>
                    <View style={styles.categoryBadge}>
                      <Text style={styles.categoryText}>{benefit.category}</Text>
                    </View>
                  </View>
                  <Text style={styles.benefitTitle}>{benefit.title}</Text>
                </View>
              </View>

              <Text style={styles.benefitDesc} numberOfLines={2}>
                {benefit.description}
              </Text>

              <View style={styles.benefitFooter}>
                <View style={styles.reqRow}>
                  <Info size={14} color="#757682" />
                  <Text style={styles.reqText}>
                    {benefit.requirements?.length || 0} Requirements
                  </Text>
                </View>
                <TouchableOpacity
                  style={[
                    styles.applyBtnSmall,
                    userApplications[benefit.id] && {
                      backgroundColor: "#e6fcf5",
                      borderColor: "#007a5e",
                    },
                  ]}
                  onPress={() => {
                    if (userApplications[benefit.id]) {
                      toastService.show({
                        message: "You've already applied for this program.",
                        type: "info",
                      });
                      return;
                    }
                    Alert.alert(
                      "Benefit Application",
                      `Would you like to apply for ${benefit.title}? Our staff will review your profile.`,
                      [
                        { text: "Cancel", style: "cancel" },
                        {
                          text: "Apply Now",
                          onPress: () =>
                            handleApplyBenefit(benefit.id, benefit.title),
                        },
                      ],
                    );
                  }}
                >
                  <Text
                    style={[
                      styles.applyBtnTextSmall,
                      userApplications[benefit.id] && { color: "#007a5e" },
                    ]}
                  >
                    {userApplications[benefit.id] ? "Applied" : "Apply"}
                  </Text>
                  {!userApplications[benefit.id] && (
                    <ArrowRight size={14} color="#fff" />
                  )}
                  {userApplications[benefit.id] && (
                    <Check size={14} color="#007a5e" />
                  )}
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          </Animatable.View>
        ))
      )}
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
  emptySub: {
    fontSize: 13,
    color: "#757682",
    textAlign: "center",
    lineHeight: 20,
    marginTop: 8,
  },
  emptyState: { alignItems: "center", padding: 40 },
  emptyIconBox: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#edeef0",
    justifyContent: "center",
    alignItems: "center",
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#191c1e",
    marginTop: 16,
  },
  benefitCard: {
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#eff0f2",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.02,
    shadowRadius: 10,
    elevation: 1,
  },
  benefitHeader: { flexDirection: "row", gap: 16, marginBottom: 16 },
  benefitIconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  benefitBadgeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  benefitProvider: {
    fontSize: 10,
    fontWeight: "900",
    color: "#757682",
    letterSpacing: 1,
  },
  categoryBadge: {
    backgroundColor: "#f0f3ff",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  categoryText: { fontSize: 9, fontWeight: "800", color: "#00236f" },
  benefitTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#001d4a",
    marginTop: 2,
  },
  benefitDesc: {
    fontSize: 13,
    color: "#444651",
    lineHeight: 20,
    marginBottom: 16,
  },
  benefitFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#f3f4f6",
    paddingTop: 16,
  },
  reqRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  reqText: { fontSize: 12, color: "#757682", fontWeight: "600" },
  applyBtnSmall: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#001d4a",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  applyBtnTextSmall: { color: "#fff", fontSize: 13, fontWeight: "700" },
});
