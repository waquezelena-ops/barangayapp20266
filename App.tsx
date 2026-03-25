import React, { useEffect } from 'react';
import { View, ActivityIndicator, StatusBar, Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from '@core/context/AuthContext';
import LoginScreen from '@presentation/screens/Auth/LoginScreen';
import ResidentDashboard from '@presentation/screens/Resident/ResidentDashboardV2';
import StaffDashboard from '@presentation/screens/Staff/Management';
import OfficialAnalytics from '@presentation/screens/Official/AnalyticsHub';
import AdminDashboard from '@presentation/screens/Admin/AdminDashboard';
import ForgotPasswordScreen from '@presentation/screens/Auth/ForgotPasswordScreen';
import ResetPasswordScreen from '@presentation/screens/Auth/ResetPasswordScreen';

import CustomToast from '@presentation/components/CustomToast';
import SyncManager from '@presentation/components/SyncManager';
import { OfflineSyncService } from '@core/services/OfflineSyncService';

// Notification handling setup
// Note: SDK 54/53 in Expo Go on Android has limited support for remote notifications.
// We use a guard or simply handle the local notifications.
try {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
} catch (e) {
  console.info("Notification handler not supported in this environment (likely Expo Go).");
}

export default function App() {
  const [isResetting, setIsResetting] = React.useState(true);

  useEffect(() => {
    // ONE-TIME RESET: Clear local storage once to sync with fresh DB
    OfflineSyncService.resetAllLocalData().then(() => {
      console.log("Local Data Wiped.");
      setIsResetting(false);
    });
  }, []);

  if (isResetting) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' }}>
        <ActivityIndicator size="large" color="#00236f" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
        <MainNavigator />
        <CustomToast />
        <SyncManager />
      </AuthProvider>
    </SafeAreaProvider>
  );
}

function MainNavigator() {
  const { user, profile, loading } = useAuth();
  const [currentScreen, setCurrentScreen] = React.useState('dashboard');

  useEffect(() => {
    // Database and profile initialization now handled via Supabase cloud
  }, []);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  if (!user) {
    if (currentScreen === 'forgot') return <ForgotPasswordScreen onBack={() => setCurrentScreen('dashboard')} onResetSent={(token) => setCurrentScreen('reset')} />;
    if (currentScreen === 'reset') return <ResetPasswordScreen onComplete={() => setCurrentScreen('dashboard')} />;
    return <LoginScreen onForgot={() => setCurrentScreen('forgot')} />;
  }

  // Role-based rendering
  if (!profile) return <ActivityIndicator />;

  switch (profile.role) {
    case 'admin':
      return <AdminDashboard />;
    case 'official':
      return <OfficialAnalytics />;
    case 'staff':
      return <StaffDashboard />;
    default:
      return <ResidentDashboard />;
  }
}
