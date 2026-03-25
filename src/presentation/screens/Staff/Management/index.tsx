import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LayoutDashboard, FileText, UserCheck, HeartPulse, Package, Gift, ShoppingBag, Scale, Bell, ShieldAlert, AlertTriangle } from 'lucide-react-native';
import * as Animatable from 'react-native-animatable';

// Core Screens
import VerificationReview from '@presentation/screens/Staff/VerificationReview';
import DocumentReview from '@presentation/screens/Staff/DocumentReview';
import LuponReview from '@presentation/screens/Staff/LuponReview';
import LuponCaseDetail from '@presentation/screens/Staff/LuponCaseDetail';
import EmergencyDispatch from '@presentation/screens/Staff/EmergencyDispatch';
import ResponderView from '@presentation/screens/Staff/ResponderView';
import CommunityAdmin from '@presentation/screens/Staff/CommunityAdmin';
import DisasterCenter from '@presentation/screens/Staff/DisasterCenter';
import StaffAnalytics from '@presentation/screens/Staff/StaffAnalytics';

// New Modular UI Components
import { StaffHeader } from '@presentation/screens/Staff/components/StaffHeader';
import { StaffDashboardHome } from '@presentation/screens/Staff/components/StaffDashboardHome';
import { StaffHealthModule } from '@presentation/screens/Staff/components/StaffHealthModule';
import { StaffInventoryModule } from '@presentation/screens/Staff/components/StaffInventoryModule';
import { StaffDocumentsModule } from '@presentation/screens/Staff/components/StaffDocumentsModule';
import { StaffVerificationsModule } from '@presentation/screens/Staff/components/StaffVerificationsModule';
import { StaffBenefitsModule } from '@presentation/screens/Staff/components/StaffBenefitsModule';
import { StaffMarketModule } from '@presentation/screens/Staff/components/StaffMarketModule';
import { StaffLuponModule } from '@presentation/screens/Staff/components/StaffLuponModule';
import { StaffTabNavigator, StaffEmergencyModule, FilePreviewModal } from '@presentation/screens/Staff/components/ManagementModules';

// Hook
import { useStaffManagementData, StaffModule } from '@presentation/screens/Staff/hooks/useStaffManagementData';

export default function StaffManagement() {
  const {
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
  } = useStaffManagementData();

  if (selectedResident) return <VerificationReview resident={selectedResident} onBack={() => setSelectedResident(null)} />;
  if (selectedDocument) return <DocumentReview item={selectedDocument} onBack={() => setSelectedDocument(null)} />;
  if (selectedComplaint) return <LuponReview complaint={selectedComplaint} onBack={() => setSelectedComplaint(null)} />;
  if (selectedLuponCase) return <LuponCaseDetail caseData={selectedLuponCase} onBack={() => setSelectedLuponCase(null)} />;
  if (showEmergency) return <EmergencyDispatch onBack={() => setShowEmergency(false)} />;
  if (showResponder) return <ResponderView onBack={() => setShowResponder(false)} />;

  const tabs = [
    { id: StaffModule.Home, label: 'DASHBOARD', icon: <LayoutDashboard size={18} color={activeTab === StaffModule.Home ? '#001d4a' : '#757682'} /> },
    { id: StaffModule.Documents, label: 'DOCS', icon: <FileText size={18} color={activeTab === StaffModule.Documents ? '#001d4a' : '#757682'} /> },
    { id: StaffModule.Verifications, label: 'VERIFY', icon: <UserCheck size={18} color={activeTab === StaffModule.Verifications ? '#001d4a' : '#757682'} /> },
    { id: StaffModule.Health, label: 'HEALTH', icon: <HeartPulse size={18} color={activeTab === StaffModule.Health ? '#001d4a' : '#757682'} /> },
    { id: StaffModule.Inventory, label: 'STOCK', icon: <Package size={18} color={activeTab === StaffModule.Inventory ? '#001d4a' : '#757682'} /> },
    { id: StaffModule.Benefits, label: 'BENEFITS', icon: <Gift size={18} color={activeTab === StaffModule.Benefits ? '#001d4a' : '#757682'} /> },
    { id: StaffModule.Market, label: 'MARKET', icon: <ShoppingBag size={18} color={activeTab === StaffModule.Market ? '#001d4a' : '#757682'} /> },
    { id: StaffModule.Hearings, label: 'LUPON', icon: <Scale size={18} color={activeTab === StaffModule.Hearings ? '#001d4a' : '#757682'} /> },
    { id: StaffModule.Analytics, label: 'STATS', icon: <LayoutDashboard size={18} color={activeTab === StaffModule.Analytics ? '#001d4a' : '#757682'} /> },
    { id: StaffModule.Community, label: 'NEWS', icon: <Bell size={18} color={activeTab === StaffModule.Community ? '#001d4a' : '#757682'} /> },
    { id: StaffModule.Emergency, label: '🚨 SOS', icon: <ShieldAlert size={18} color={activeTab === StaffModule.Emergency ? '#ba1a1a' : '#757682'} /> },
    { id: StaffModule.Disaster, label: 'DISASTER', icon: <AlertTriangle size={18} color={activeTab === StaffModule.Disaster ? '#ba1a1a' : '#757682'} /> },
  ];

  const recentActivity = [...sosAlerts, ...documents, ...benefitApplications]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 5);

  return (
    <Animatable.View animation="fadeIn" duration={800} style={styles.container}>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <StaffHeader 
          unreadStaffCount={unreadStaffCount}
          signOut={signOut}
          setActiveTab={setActiveTab}
          pendingDocsCount={pendingDocs.length}
          pendingVerificationsCount={pendingVerifications.length}
          pendingBenefitsCount={pendingBenefits.length}
          hasLowStock={inventory.some((i: any) => i.quantity < (i.min_stock_level || 20))}
        />

        <StaffTabNavigator tabs={tabs} activeTab={activeTab} setActiveTab={setActiveTab} />

        <View style={styles.content}>
          {activeTab === StaffModule.Home && (
            <StaffDashboardHome 
              setActiveTab={setActiveTab}
              setHealthSubTab={setHealthSubTab}
              setShowEmergency={setShowEmergency}
              profiles={profiles}
              pendingDocsCount={pendingDocs.length}
              activeSosCount={sosAlerts.filter(s => s.status !== 'resolved').length}
              pendingMedRequestsCount={medicineRequests.filter(m => m.status === 'pending').length}
              recentActivity={recentActivity}
            />
          )}
          {activeTab === StaffModule.Documents && (
            <StaffDocumentsModule pendingDocs={pendingDocs} setSelectedDocument={setSelectedDocument} />
          )}
          {activeTab === StaffModule.Verifications && (
            <StaffVerificationsModule pendingVerifications={pendingVerifications} setSelectedResident={setSelectedResident} />
          )}
          {activeTab === StaffModule.Health && (
            <StaffHealthModule 
              healthSubTab={healthSubTab}
              setHealthSubTab={setHealthSubTab}
              appointments={appointments}
              medicineRequests={medicineRequests}
              healthRecords={healthRecords}
              handleUpdateAppointment={handleUpdateAppointment}
              handleUpdateMedicineRequest={handleUpdateMedicineRequest}
              setSelectedFileUrl={setSelectedFileUrl}
            />
          )}
          {activeTab === StaffModule.Inventory && (
            <StaffInventoryModule 
              inventorySearch={inventorySearch}
              setInventorySearch={setInventorySearch}
              inventoryCategory={inventoryCategory}
              setInventoryCategory={setInventoryCategory}
              filteredInventory={filteredInventory}
              lowStockItems={lowStockItems}
              handleRestock={handleRestock}
              handleStockAdjust={handleStockAdjust}
            />
          )}
          {activeTab === StaffModule.Benefits && (
            <StaffBenefitsModule benefitApplications={benefitApplications} handleUpdateBenefitStatus={handleUpdateBenefitStatus} />
          )}
          {activeTab === StaffModule.Market && (
            <StaffMarketModule marketplaceListings={marketplaceListings} handleUpdateListingStatus={handleUpdateListingStatus} handleDeleteListing={handleDeleteListing} />
          )}
          {activeTab === StaffModule.Hearings && (
            <StaffLuponModule complaints={complaints} setSelectedComplaint={setSelectedComplaint} />
          )}
          {activeTab === StaffModule.Emergency && (
            <StaffEmergencyModule setShowEmergency={setShowEmergency} setShowResponder={setShowResponder} />
          )}
          {activeTab === StaffModule.Analytics && (
            <StaffAnalytics 
              profiles={profiles} 
              documents={documents} 
              sos={sosAlerts} 
              inventory={inventory} 
              benefits={benefitApplications}
              configs={configs} 
            />
          )}
          {activeTab === StaffModule.Community && <CommunityAdmin onBack={() => setActiveTab(StaffModule.Home)} />}
          {activeTab === StaffModule.Disaster && <DisasterCenter />}
        </View>

        <FilePreviewModal selectedFileUrl={selectedFileUrl} setSelectedFileUrl={setSelectedFileUrl} />
      </SafeAreaView>
    </Animatable.View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fb' },
  content: { flex: 1 },
});
