import React from "react";
import { View, StyleSheet, Linking, StatusBar, RefreshControl, Modal } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BlurView } from "expo-blur";
import { useDashboardData } from "@presentation/screens/Resident/hooks/useDashboardData";

// Components
import { DashboardHeader } from "@presentation/screens/Resident/components/DashboardHeader";
import { DashboardHome } from "@presentation/screens/Resident/components/DashboardHome";
import { DashboardServices } from "@presentation/screens/Resident/components/DashboardServices";
import { DashboardBenefits } from "@presentation/screens/Resident/components/DashboardBenefits";
import { DashboardBottomNav } from "@presentation/screens/Resident/components/DashboardBottomNav";
import { DashboardModals } from "@presentation/screens/Resident/components/DashboardModals";

// Sub-views
import IdentityVerification from "@presentation/screens/Resident/IdentityVerification";
import Marketplace from "@presentation/screens/Resident/Marketplace";
import DisasterPortal from "@presentation/screens/Resident/DisasterPortal";
import SKProjects from "@presentation/screens/Resident/SKProjects";
import CommunityProjects from "@presentation/screens/Resident/CommunityProjects";
import BarangayNews from "@presentation/screens/Resident/BarangayNews";
import ProfileSettings from "@presentation/screens/Resident/ProfileSettings";
import PersonalNotifications from "@presentation/screens/Resident/PersonalNotifications";

export default function ResidentDashboardV2() {
  const data = useDashboardData();

  const handleSOSDirectCall = () => {
    Linking.openURL("tel:911"); // Replace with actual barangay hotline if available
  };

  // Sub-view Router (Excluding long-form views that should take full screen)
  if (data.activeSubView === "verification")
    return (
      <IdentityVerification
        onBack={() => data.setActiveSubView(null)}
        onSuccess={() => {
          data.setActiveSubView(null);
          data.setShowVerifiedSuccess(true);
          data.refreshProfile();
        }}
      />
    );
  if (data.activeSubView === "market")
    return <Marketplace onBack={() => data.setActiveSubView(null)} />;
  if (data.activeSubView === "disaster")
    return <DisasterPortal onBack={() => data.setActiveSubView(null)} residentid={data.profile?.id || ''} />;
  if (data.activeSubView === "sk_projects")
    return <SKProjects onBack={() => data.setActiveSubView(null)} projects={data.skProjects} />;
  if (data.activeSubView === "community_projects")
    return <CommunityProjects onBack={() => data.setActiveSubView(null)} projects={data.communityProjects} />;
  if (data.activeSubView === "barangay_news")
    return <BarangayNews onBack={() => data.setActiveSubView(null)} news={data.barangayNews} />;
  // Settings and Notifications will now be handled as Modals or overlays within the main layout


  const renderContent = () => {
    switch (data.activeTab) {
      case "home":
        return (
          <DashboardHome
            profile={data.profile}
            homeAnim={data.homeAnim}
            homeBentoAnim={data.homeBentoAnim}
            homeSosAnim={data.homeSosAnim}
            activeSOS={data.activeSOS}
            barangayNews={data.barangayNews}
            communityProjects={data.communityProjects}
            skProjects={data.skProjects}
            greenCornerPosts={data.greenCornerPosts}
            documents={data.documents}
            nextAppointment={data.nextAppointment}
            luponCases={data.luponCases}

            queuedItems={data.queuedItems}
            onDocPress={(doc) => {
              data.setSelectedDoc(doc);
              data.setShowDocDetailModal(true);
            }}
            onHealthPress={(appt) => {
              data.setSelectedHealthAppt(appt);
              data.setShowHealthDetailModal(true);
            }}
            onLuponPress={(caseData) => {
              data.setSelectedLuponCase(caseData);
              data.setShowLuponDetailModal(true);
            }}
            stuckCount={data.stuckCount}
            setShowSOSCategory={data.setShowSOSCategory}
            checkVerification={data.checkVerification}
            onServicePress={(tab, subView) => {
              data.setActiveTab(tab as any);
              if (subView) data.setActiveServicesSubView(subView as any);
            }}
            onSubViewPress={(subView) => data.setActiveSubView(subView)}
            onVerificationNavigate={() => data.setActiveSubView("verification")}
          />
        );
      case "services":
        return (
          <DashboardServices
            activeServicesSubView={data.activeServicesSubView}
            communityAlerts={data.communityAlerts}
            profile={data.profile}
            setActiveServicesSubView={data.setActiveServicesSubView}
            checkVerification={data.checkVerification}
          />
        );
      case "benefits":
        return (
          <DashboardBenefits
            loadingBenefits={data.loadingBenefits}
            benefits={data.benefits}
            userApplications={data.userApplications}
            profile={data.profile}
            handleApplyBenefit={data.handleApplyBenefit}
          />
        );
      case "market":
        return (
          <Marketplace onBack={() => data.setActiveTab("home")} hideHeader={true} />
        );
      case "settings":
        return (
          <ProfileSettings onBack={() => data.setActiveTab("home")} />
        );
      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <StatusBar barStyle="dark-content" />
      
      {/* Header is now always visible unless a full-screen sub-view is active */}
      {!data.activeSubView && (
        <DashboardHeader
          profile={data.profile}
          unreadNotifCount={data.unreadNotifCount}
          stuckCount={data.stuckCount}
          onNotificationPress={() => data.setActiveSubView("notifications")}
          onProfilePress={() => data.setShowSettingsModal(true)}
        />
      )}

      <View style={styles.content}>
        {renderContent()}
      </View>

      <DashboardBottomNav
        activeTab={data.activeTab}
        setActiveTab={data.setActiveTab}
        profile={data.profile}
      />

      <DashboardModals
        {...data}
        handleSOSDirectCall={handleSOSDirectCall}
        onVerificationNavigate={() => data.setActiveSubView("verification")}
      />

      {/* Notifications Popup */}
      <Modal 
        visible={data.activeSubView === "notifications"} 
        transparent 
        animationType="slide"
        onRequestClose={() => data.setActiveSubView(null)}
      >
        <View style={styles.modalContainer}>
          <BlurView intensity={20} tint="dark" style={StyleSheet.absoluteFill} />
          <PersonalNotifications 
            onBack={() => data.setActiveSubView(null)} 
            profile={data.profile}
            notifications={data.notifications}
            onRefresh={data.onRefresh}
            setNotifications={data.setNotifications}
          />
        </View>
      </Modal>

      {/* Profile Settings Overlay */}
      {data.activeSubView === "settings" && (
        <View style={StyleSheet.absoluteFill}>
          <ProfileSettings onBack={() => data.setActiveSubView(null)} />
        </View>
      )}

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  content: {
    flex: 1,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
});

