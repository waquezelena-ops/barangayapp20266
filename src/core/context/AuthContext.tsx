import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '@core/services/supabase';
import { sendPasswordResetEmail } from '@core/services/mailService';
import { AudioService } from '@core/services/AudioService';
import * as SecureStore from 'expo-secure-store';
import * as LocalAuthentication from 'expo-local-authentication';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NotificationService } from '@core/services/NotificationService';

export interface Profile {
  id: string;
  fullName: string;
  firstName?: string;
  lastName?: string;
  middleName?: string;
  suffix?: string;
  email: string;
  username: string;
  mobileNumber: string;
  role: 'resident' | 'staff' | 'official' | 'admin';
  status: 'unverified' | 'verified' | 'deleted';
  password?: string;
  address?: any;
  brgyId?: string;
  birthday?: string;
  avatar_url?: string;
  karma?: number;
  reportsCount?: number;
}

export interface AuthContextType {
  profile: Profile | null;
  user: Profile | null;
  signIn: (identifier: string, pass: string) => Promise<{ user?: Profile; error?: string }>;
  signUp: (email: string, pass: string, profileData: Partial<Profile>, autoLogin?: boolean) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<{ error?: string; success?: boolean; token?: string }>;
  completePasswordReset: (token: string, newPass: string) => Promise<{ error?: string; success?: boolean }>;
  updateProfile: (updates: Partial<Profile>) => Promise<{ error?: string; success?: boolean }>;
  deleteAccount: () => Promise<{ error?: string; success?: boolean }>;
  refreshProfile: () => Promise<{ error?: string; success?: boolean }>;
  setupSecurityPin: (pin: string) => Promise<{ success: boolean; error?: string }>;
  verifySecurityPin: (pin: string) => Promise<{ success: boolean; error?: string }>;
  enableBiometrics: () => Promise<{ success: boolean; error?: string }>;
  disableBiometrics: () => Promise<void>;
  checkBiometricStatus: () => Promise<{ enabled: boolean; available: boolean }>;
  trustThisDevice: () => Promise<void>;
  quickSignIn: () => Promise<{ user?: Profile; error?: string }>;
  isDeviceTrusted: boolean;
  biometricEnabled: boolean;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const mapFromDB = (data: any): Profile | null => {
  if (!data) return null;
  // Standardize multiple variants of the same concept
  return {
    ...data,
    fullName: data.fullname || data.full_name || data.fullName,
    firstName: data.first_name || data.firstName,
    lastName: data.last_name || data.lastName,
    middleName: data.middle_name || data.middleName,
    suffix: data.suffix,
    mobileNumber: data.mobilenumber || data.mobileNumber || data.phone_number,
    brgyId: data.brgyid || data.brgyId,
    avatar_url: data.avatar_url || data.avatarUrl,
    password: data.password, 
  };
};

const mapToDB = (profile: any) => {
  const mapped: any = {};
  if (profile.id !== undefined) mapped.id = profile.id;
  if (profile.email !== undefined) mapped.email = profile.email;
  if (profile.username !== undefined) mapped.username = profile.username;
  if (profile.role !== undefined) mapped.role = profile.role;
  if (profile.status !== undefined) mapped.status = profile.status;
  if (profile.password !== undefined) mapped.password = profile.password;
  if (profile.birthday !== undefined) mapped.birthday = profile.birthday;
  if (profile.address !== undefined) mapped.address = profile.address;
  if (profile.avatar_url !== undefined) mapped.avatar_url = profile.avatar_url;
  if (profile.karma !== undefined) mapped.karma = profile.karma;
  
  if (profile.fullName !== undefined) mapped.fullname = profile.fullName;
  if (profile.firstName !== undefined) mapped.first_name = profile.firstName;
  if (profile.lastName !== undefined) mapped.last_name = profile.lastName;
  if (profile.middleName !== undefined) mapped.middle_name = profile.middleName;
  if (profile.suffix !== undefined) mapped.suffix = profile.suffix;
  if (profile.mobileNumber !== undefined) mapped.mobilenumber = profile.mobileNumber;
  if (profile.brgyId !== undefined) mapped.brgyid = profile.brgyId;
  return mapped;
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDeviceTrusted, setIsDeviceTrusted] = useState(false);
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [authInitialized, setAuthInitialized] = useState(false);

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        // 1. Check for persistent trust token
        const trustToken = await SecureStore.getItemAsync('BC_TRUST_TOKEN');
        const trustExpiry = await SecureStore.getItemAsync('BC_TRUST_EXPIRY');
        
        if (trustToken && trustExpiry) {
          const expiryDate = new Date(trustExpiry);
          if (expiryDate > new Date()) {
            setIsDeviceTrusted(true);
            
            // Auto-refresh profile if trusted
            const cachedProfile = await AsyncStorage.getItem('BC_CACHED_PROFILE');
            if (cachedProfile) {
              setProfile(mapFromDB(JSON.parse(cachedProfile)));
            }
          } else {
            // Expired
            await SecureStore.deleteItemAsync('BC_TRUST_TOKEN');
            await SecureStore.deleteItemAsync('BC_TRUST_EXPIRY');
          }
        }

        // 2. Check Biometric preference
        const bioEnabled = await AsyncStorage.getItem('BC_BIOMETRIC_ENABLED');
        setBiometricEnabled(bioEnabled === 'true');

      } catch (e) {
        console.error('[AuthInit] Error:', e);
      } finally {
        setLoading(false);
        setAuthInitialized(true);
      }
    };

    initializeAuth();
  }, []);

  const signIn = async (identifier: string, pass: string) => {
    try {
      const cleanIdentifier = identifier.trim();
      console.log(`[Auth] Attempting sign-in for: "${cleanIdentifier}"`);

      // Use ilike for case-insensitive matching where possible
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .or(`email.ilike.${cleanIdentifier},username.ilike.${cleanIdentifier},mobilenumber.eq.${cleanIdentifier},brgyid.eq.${cleanIdentifier}`);

      if (error) {
        console.error('[Auth] Sign in query error:', error.message);
        return { error: 'Database error occurred' };
      }

      if (!data || data.length === 0) {
        console.warn('[Auth] No user found matching identifier:', cleanIdentifier);
        return { error: 'User not found' };
      }

      const userProfile = data[0];

      if (userProfile && userProfile.password === pass) {
        const profile = mapFromDB(userProfile);
        setProfile(profile);
        
        // Voice greeting based on time of day - use first name for a more personal touch
        if (profile) {
          const greetingName = profile.firstName || profile.fullName?.split(' ')[0] || 'Resident';
          AudioService.speakGreeting(greetingName);
        }
        
        return { user: profile || undefined };
      }
      return { error: 'Invalid credentials' };
    } catch (e) {
      console.error('Sign in catch error:', e);
      return { error: 'Database error occurred' };
    }
  };

  const signUp = async (email: string, pass: string, profileData: Partial<Profile>, autoLogin = true) => {
    try {
      const { data: exists } = await supabase
        .from('profiles')
        .select('id')
        .or(`email.eq.${email},username.eq.${profileData.username}`)
        .single();

      if (exists) return { error: 'Email or Username already exists' };

      const id = Date.now().toString();
      const brgyId = `BRGY-RES-${Math.floor(Math.random() * 900) + 100}`;
      
      const { data, error } = await supabase
        .from('profiles')
        .insert(mapToDB({
          ...profileData,
          id,
          email,
          password: pass,
          brgyId
        }))
        .select()
        .single();

      if (error) {
        console.error('Sign up error:', error);
        return { error: 'Registration failed' };
      }

      if (autoLogin) {
        setProfile(mapFromDB(data));
      } else {
        // Welcome message for manual login cases
        AudioService.speak("Great! Welcome to Barangay App! Please Login.");
      }
      return {};
    } catch (e) {
      console.error('Sign up catch error:', e);
      return { error: 'Registration failed' };
    }
  };

  const requestPasswordReset = async (email: string) => {
    const { data: user, error } = await supabase
      .from('profiles')
      .select('*')
      .ilike('email', email)
      .single();

    if (!user) return { error: 'User with this email does not exist' };

    const token = Math.floor(100000 + Math.random() * 900000).toString();
    const expiry = new Date(Date.now() + 3600000).toISOString();

    await supabase
      .from('profiles')
      .update({ resetToken: token, tokenExpiry: expiry })
      .eq('id', user.id);

    const { success, error: mailError } = await sendPasswordResetEmail(email, token);
    if (!success) return { error: mailError };

    return { success: true, token };
  };

  const completePasswordReset = async (token: string, newPass: string) => {
    const { data: user } = await supabase
      .from('profiles')
      .select('*')
      .eq('resetToken', token)
      .gt('tokenExpiry', new Date().toISOString())
      .single();

    if (!user) return { error: 'Invalid or expired token' };

    await supabase
      .from('profiles')
      .update({ password: newPass, resetToken: null, tokenExpiry: null })
      .eq('id', user.id);

    return { success: true };
  };

  const updateProfile = async (updates: Partial<Profile>) => {
    if (!profile) return { error: 'No logged in user' };
    try {
      const { data, error } = await supabase
        .from('profiles')
        .update(mapToDB(updates))
        .eq('id', profile.id)
        .select()
        .single();

      if (error) throw error;

      setProfile(mapFromDB(data));
      return { success: true };
    } catch (e) {
      console.error('Update Profile Error:', e);
      return { error: 'Failed to update profile' };
    }
  };

  const signOut = async () => {
    setProfile(null);
  };

  const deleteAccount = async () => {
    if (!profile) return { error: 'No logged in user' };
    try {
      const { error } = await supabase
        .from('profiles')
        .delete()
        .eq('id', profile.id);

      if (error) throw error;

      setProfile(null);
      return { success: true };
    } catch (e) {
      console.error('Delete Account Error:', e);
      return { error: 'Failed to delete account' };
    }
  };

  const setupSecurityPin = async (pin: string) => {
    try {
      await SecureStore.setItemAsync('BC_SECURITY_PIN', pin); // In real app, hash this
      return { success: true };
    } catch (e) {
      return { success: false, error: 'Failed to save PIN' };
    }
  };

  const verifySecurityPin = async (pin: string) => {
    try {
      const storedPin = await SecureStore.getItemAsync('BC_SECURITY_PIN');
      if (storedPin === pin) return { success: true };
      return { success: false, error: 'Incorrect PIN' };
    } catch (e) {
      return { success: false, error: 'System error' };
    }
  };

  const checkBiometricStatus = async () => {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();
    return { 
      enabled: biometricEnabled, 
      available: hasHardware && isEnrolled 
    };
  };

  const enableBiometrics = async () => {
    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Authenticate to enable Biometrics',
      });
      if (result.success) {
        await AsyncStorage.setItem('BC_BIOMETRIC_ENABLED', 'true');
        setBiometricEnabled(true);
        if (profile) {
          await NotificationService.sendNotification(
            profile.id,
            'Security Update: Biometrics Enabled',
            'You have successfully enabled biometric authentication for your account.',
            'profile',
            'high'
          );
        }
        return { success: true };
      }
      return { success: false, error: 'Authentication failed' };
    } catch (e) {
      return { success: false, error: 'Biometric error' };
    }
  };

  const disableBiometrics = async () => {
    await AsyncStorage.removeItem('BC_BIOMETRIC_ENABLED');
    setBiometricEnabled(false);
    if (profile) {
      await NotificationService.sendNotification(
        profile.id,
        'Security Update: Biometrics Disabled',
        'Biometric authentication has been disabled for your account.',
        'profile',
        'urgent'
      );
    }
  };

  const trustThisDevice = async () => {
    if (!profile) return;
    const token = Math.random().toString(36).substring(2) + Date.now().toString(36);
    const expiry = new Date();
    expiry.setDate(expiry.getDate() + 120);
    
    await SecureStore.setItemAsync('BC_TRUST_TOKEN', token);
    await SecureStore.setItemAsync('BC_TRUST_EXPIRY', expiry.toISOString());
    await AsyncStorage.setItem('BC_CACHED_PROFILE', JSON.stringify(profile));
    setIsDeviceTrusted(true);
    await NotificationService.sendNotification(
      profile.id,
      'Security Update: New Trusted Device',
      `This device has been marked as trusted for 120 days. ${new Date().toLocaleDateString()}`,
      'profile',
      'normal'
    );
  };

  const refreshProfile = async () => {
    if (!profile) return { error: 'No logged in user' };
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', profile.id)
        .single();
      if (error) throw error;
      setProfile(mapFromDB(data));
      return { success: true };
    } catch (e) {
      console.error('Refresh Profile Error:', e);
      return { error: 'Failed to refresh profile' };
    }
  };

  const quickSignIn = async () => {
    try {
      const bioEnabled = await AsyncStorage.getItem('BC_BIOMETRIC_ENABLED');
      if (bioEnabled === 'true') {
        const result = await LocalAuthentication.authenticateAsync({
          promptMessage: 'Sign in to Barangay Connect',
        });
        if (!result.success) return { error: 'Biometric failed' };
      }

      const cached = await AsyncStorage.getItem('BC_CACHED_PROFILE');
      if (cached) {
        const p = mapFromDB(JSON.parse(cached));
        setProfile(p);
        if (p) {
          const greetingName = p.firstName || p.fullName?.split(' ')[0] || 'Resident';
          AudioService.speakGreeting(greetingName);
        }
        return { user: p || undefined };
      }
      return { error: 'No cached profile' };
    } catch (e) {
      return { error: 'Quick sign in failed' };
    }
  };

  return (
    <AuthContext.Provider value={{ 
      profile, user: profile, signIn, signUp, signOut, requestPasswordReset, 
      completePasswordReset, updateProfile, deleteAccount, refreshProfile, 
      setupSecurityPin, verifySecurityPin, enableBiometrics, disableBiometrics,
      checkBiometricStatus, trustThisDevice, quickSignIn,
      isDeviceTrusted, biometricEnabled, loading 
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
