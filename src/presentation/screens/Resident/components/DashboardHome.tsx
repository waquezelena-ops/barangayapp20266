import React from "react";
import { View, StyleSheet, Animated } from "react-native";
import { 
  Newspaper, LayoutGrid, Award, Leaf 
} from "lucide-react-native";
import * as Animatable from "react-native-animatable";
import { BlurView } from "expo-blur";
import { 
  MaintenanceAlert, 
  VerificationBanner, 
  DashboardHero, 
  QuickServicesBento, 
  DashboardGallery,
  DashboardQuickStatus
} from "./DashboardHomeModules";

interface DashboardHomeProps {
  profile: any;
  homeAnim: Animated.Value;
  homeBentoAnim: Animated.Value;
  homeSosAnim: Animated.Value;
  activeSOS: any;
  barangayNews: any[];
  communityProjects: any[];
  skProjects: any[];
  greenCornerPosts: any[];
  documents: any[];
  nextAppointment: any;
  luponCases: any[];
  queuedItems: any[];

  stuckCount: number;
  onDocPress: (doc: any) => void;
  onHealthPress: (appt: any) => void;
  onLuponPress: (caseData: any) => void;
  setShowSOSCategory: (show: boolean) => void;
  checkVerification: (callback: () => void) => void;
  onServicePress: (service: string, subView?: string) => void;
  onSubViewPress: (subView: string) => void;
  onVerificationNavigate: () => void;
}

export const DashboardHome: React.FC<DashboardHomeProps> = ({
  profile,
  homeAnim,
  homeBentoAnim,
  homeSosAnim,
  activeSOS,
  barangayNews,
  communityProjects,
  skProjects,
  greenCornerPosts,
  documents,
  nextAppointment,
  luponCases,
  queuedItems,

  stuckCount,
  onDocPress,
  onHealthPress,
  onLuponPress,
  setShowSOSCategory,
  checkVerification,
  onServicePress,
  onSubViewPress,
  onVerificationNavigate,
}) => {
  return (
    <View style={styles.tabContent}>
      <MaintenanceAlert stuckCount={stuckCount} />
      <VerificationBanner profile={profile} onNavigate={onVerificationNavigate} />

      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: 160 }]}
        scrollEventThrottle={16}
      >
        <Animatable.View animation="fadeIn" duration={800}>
          <DashboardHero 
            profile={profile} homeAnim={homeAnim} 
            homeSosAnim={homeSosAnim} activeSOS={activeSOS} 
            onSOSPress={() => setShowSOSCategory(true)} 
          />
        </Animatable.View>

        <Animatable.View animation="fadeInUp" delay={200} duration={800}>
          <QuickServicesBento 
            profile={profile} homeBentoAnim={homeBentoAnim} 
            onServicePress={onServicePress} onSubViewPress={onSubViewPress} 
            checkVerification={checkVerification} 
          />
        </Animatable.View>

        <Animatable.View animation="fadeInUp" delay={400} duration={800}>
          <DashboardQuickStatus 
            documents={documents} 
            nextAppointment={nextAppointment} 
            luponCases={luponCases} 
            queuedItems={queuedItems}
            onDocPress={onDocPress}
            onHealthPress={onHealthPress}
            onLuponPress={onLuponPress}
          />
        </Animatable.View>


        <DashboardGallery 
          title="Barangay News" sub="Official Sun Valley Updates"
          items={barangayNews} onSeeAll={() => onSubViewPress("barangay_news")}
          emptyLabel="No news articles yet." emptyIcon={<Newspaper size={32} color="#c5c5d3" />}
          badgeColor="#e8edff"
        />

        <DashboardGallery 
          title="Community Projects" sub="Building a better Sun Valley"
          items={communityProjects} onSeeAll={() => onSubViewPress("community_projects")}
          emptyLabel="No active projects listed." emptyIcon={<LayoutGrid size={32} color="#c5c5d3" />}
        />

        <DashboardGallery 
          title="SK Projects" sub="Youth-led Initiatives"
          items={skProjects} onSeeAll={() => onSubViewPress("sk_projects")}
          emptyLabel="No SK projects yet." emptyIcon={<Award size={32} color="#c5c5d3" />}
          badgeColor="#fff2f2"
        />

        <DashboardGallery 
          title="Green Corner" sub="Urban Farming & Sustainability"
          items={greenCornerPosts} onSeeAll={() => onSubViewPress("green_corner")}
          emptyLabel="No eco guides posted yet." emptyIcon={<Leaf size={32} color="#c5c5d3" />}
          badgeColor="#e6fcf5" badgeText="ECO"
          badgeIcon={<Leaf size={12} color="#007a5e" />}
        />
      </Animated.ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  tabContent: { flex: 1, paddingHorizontal: 24, paddingTop: 20 },
  scrollContent: { paddingBottom: 160 },
});
