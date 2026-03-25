import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  ScrollView,
  Image,
  ActivityIndicator,
  StyleSheet,
  Dimensions,
  Platform,
} from "react-native";
import { BlurView } from "expo-blur";

import {
  X,
  User,
  Check,
  MapPin,
  Mail,
  Fingerprint,
  Smartphone,
  Settings as SettingsIcon,
  Cake,
  XCircle,
  CheckCircle2,
  Clock,
  BadgeCheck,
  Info,
  Phone,
  Activity,
  AlertTriangle,
  ShieldAlert as SOS,
  Zap,
  ArrowRight,
  Lock,
} from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";
import * as Animatable from "react-native-animatable";
import { VerifiedSuccessModal } from "@presentation/components/VerifiedSuccessModal";
import { toastService } from "@core/services/toastService";

// Sub-modal Components
import { SettingsModal } from "./modals/SettingsModal";
import { VerificationStatusModal } from "./modals/VerificationStatusModal";
import { SOSModals } from "./modals/SOSModals";
import { StatusDetailModal } from "./modals/StatusDetailModal";
import { VerificationRequiredModal } from "./modals/VerificationRequiredModal";


const { width } = Dimensions.get("window");

interface DashboardModalsProps {
  profile: any;
  showSettingsModal: boolean;
  setShowSettingsModal: (show: boolean) => void;
  profileLoading: boolean;
  refreshProfile: () => Promise<{ error?: string; success?: boolean }>;
  biometricEnabled: boolean;
  disableBiometrics: () => Promise<void>;
  enableBiometrics: () => Promise<{ success: boolean; error?: string }>;
  isDeviceTrusted: boolean;
  trustThisDevice: () => Promise<void>;
  setActiveTab: (tab: any) => void;
  setActiveSubView: (view: any) => void;
  showStatusModal: boolean;
  setShowStatusModal: (show: boolean) => void;
  latestVerification: any;
  showDocDetailModal: boolean;
  setShowDocDetailModal: (show: boolean) => void;
  selectedDoc: any;
  showSOSCategory: boolean;
  setShowSOSCategory: (show: boolean) => void;
  setSelectedSOSCategory: (cat: string) => void;
  handleSOSDispatch: (bypass?: boolean) => Promise<void>;
  showSOSDispatchModal: boolean;
  setShowSOSDispatchModal: (show: boolean) => void;
  sosLoading: boolean;
  selectedSOSCategory: string | null;
  handleSOSDirectCall: () => void;
  showVerificationRequiredModal: boolean;
  setShowVerificationRequiredModal: (show: boolean) => void;
  showVerifiedSuccess: boolean;
  setShowVerifiedSuccess: (show: boolean) => void;
  onVerificationNavigate: () => void;
  showHealthDetailModal: boolean;
  setShowHealthDetailModal: (show: boolean) => void;
  selectedHealthAppt: any;
  showLuponDetailModal: boolean;
  setShowLuponDetailModal: (show: boolean) => void;
  selectedLuponCase: any;
}

export const DashboardModals: React.FC<DashboardModalsProps> = (props) => {
  const {
    profile,
    showSettingsModal,
    setShowSettingsModal,
    profileLoading,
    biometricEnabled,
    disableBiometrics,
    enableBiometrics,
    isDeviceTrusted,
    trustThisDevice,
    setActiveSubView,
    showStatusModal,
    setShowStatusModal,
    latestVerification,
    showDocDetailModal,
    setShowDocDetailModal,
    selectedDoc,
    showSOSCategory,
    setShowSOSCategory,
    setSelectedSOSCategory,
    handleSOSDispatch,
    showSOSDispatchModal,
    setShowSOSDispatchModal,
    sosLoading,
    selectedSOSCategory,
    handleSOSDirectCall,
    showVerificationRequiredModal,
    setShowVerificationRequiredModal,
    showVerifiedSuccess,
    setShowVerifiedSuccess,
    onVerificationNavigate,
    showHealthDetailModal,
    setShowHealthDetailModal,
    selectedHealthAppt,
    showLuponDetailModal,
    setShowLuponDetailModal,
    selectedLuponCase,
  } = props;

  return (
    <>
      <SettingsModal 
        visible={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
        profile={profile}
        profileLoading={profileLoading}
        setActiveSubView={setActiveSubView}
      />

      <VerificationStatusModal 
        visible={showStatusModal}
        onClose={() => setShowStatusModal(false)}
        verification={latestVerification}
      />
      
      <StatusDetailModal 
        visible={showDocDetailModal} 
        onClose={() => setShowDocDetailModal(false)}
        title={selectedDoc?.type || "Document Request"}
        id={selectedDoc?.id || ""}
        color="#00236f"
        status={selectedDoc?.status}
        items={[
          { label: "APPLICANT", value: profile?.fullName || "Resident" },
          { label: "REQUEST DATE", value: selectedDoc?.date || "N/A" },
          { label: "PAYMENT", value: selectedDoc?.payment_method || "N/A" }
        ]}
      />

      <StatusDetailModal 
        visible={showHealthDetailModal} 
        onClose={() => setShowHealthDetailModal(false)}
        title="Health Appointment"
        id={selectedHealthAppt?.id || ""}
        color="#00714d"
        status={selectedHealthAppt?.status}
        items={[
          { label: "SERVICE", value: selectedHealthAppt?.service_type || selectedHealthAppt?.name || "Medical Check-up" },
          { label: "SCHEDULE", value: selectedHealthAppt?.date || "N/A" },
          { label: "SLOT", value: selectedHealthAppt?.time_slot || "9:00 AM" }
        ]}
      />

      <StatusDetailModal 
        visible={showLuponDetailModal} 
        onClose={() => setShowLuponDetailModal(false)}
        title="Lupon Case Details"
        id={selectedLuponCase?.id || ""}
        color="#ba1a1a"
        status={selectedLuponCase?.status}
        items={[
          { label: "NATURE", value: selectedLuponCase?.nature_of_complaint || "General Grievance" },
          { label: "RESPONDENT", value: selectedLuponCase?.respondent_name || "N/A" },
          { label: "FILED ON", value: selectedLuponCase?.created_at ? new Date(selectedLuponCase.created_at).toLocaleDateString() : "N/A" }
        ]}
      />

      <SOSModals 
        showSOSCategory={showSOSCategory}
        setShowSOSCategory={setShowSOSCategory}
        setSelectedSOSCategory={setSelectedSOSCategory}
        handleSOSDispatch={handleSOSDispatch}
        showSOSDispatchModal={showSOSDispatchModal}
        setShowSOSDispatchModal={setShowSOSDispatchModal}
        sosLoading={sosLoading}
        selectedSOSCategory={selectedSOSCategory}
        handleSOSDirectCall={handleSOSDirectCall}
      />

      <VerificationRequiredModal 
        visible={showVerificationRequiredModal}
        onClose={() => setShowVerificationRequiredModal(false)}
        onNavigate={onVerificationNavigate}
      />

      <VerifiedSuccessModal
        visible={showVerifiedSuccess}
        onClose={() => setShowVerifiedSuccess(false)}
        residentName={profile?.fullName || "Resident"}
      />
    </>
  );
};



