import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@core/context/AuthContext';
import { toastService } from '@core/services/toastService';
import { Lock, ArrowRight, ShieldCheck, Eye, EyeOff } from 'lucide-react-native';

export default function ResetPasswordScreen({ token: initialToken, onComplete }: { token?: string, onComplete: () => void }) {
  const [token, setToken] = useState(initialToken || '');
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { completePasswordReset } = useAuth();

  const handleReset = async () => {
    if (!token || !newPassword) {
      toastService.show({
        type: 'error',
        message: 'Required',
        description: 'Token and New Password are required.',
      });
      return;
    }
    setLoading(true);
    const { success, error } = await completePasswordReset(token, newPassword);
    setLoading(false);
    if (success) {
      toastService.show({
        type: 'success',
        message: 'Password Updated',
        description: 'You can now log in with your new password.',
      });
      onComplete(); // Navigate back to login
    } else {
      toastService.show({
        type: 'error',
        message: 'Update Failed',
        description: error || 'Failed to reset password.',
      });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.flex}>
        <View style={styles.inner}>
          <View style={styles.header}>
            <View style={styles.iconCircle}>
              <ShieldCheck size={40} color="#00236f" />
            </View>
            <Text style={styles.title}>Reset Password</Text>
            <Text style={styles.subtitle}>Enter the 6-digit code from your email and your new password.</Text>
          </View>

          <View style={styles.form}>
            <View style={styles.inputWrapper}>
              <TextInput
                placeholder="Recovery Token (6-digits)"
                value={token}
                onChangeText={setToken}
                style={styles.input}
                keyboardType="number-pad"
                placeholderTextColor="#757682"
              />
            </View>

            <View style={styles.inputWrapper}>
              <Lock size={20} color="#757682" style={styles.inputIcon} />
              <TextInput
                placeholder="New Password"
                value={newPassword}
                onChangeText={setNewPassword}
                secureTextEntry={!showPassword}
                style={styles.input}
                placeholderTextColor="#757682"
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
                {showPassword ? <EyeOff size={20} color="#757682" /> : <Eye size={20} color="#757682" />}
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.button} onPress={handleReset} disabled={loading}>
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <View style={styles.buttonContent}>
                  <Text style={styles.buttonText}>UPDATE PASSWORD</Text>
                  <ArrowRight size={18} color="#fff" />
                </View>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fb' },
  flex: { flex: 1 },
  inner: { padding: 32, flex: 1, justifyContent: 'center' },
  header: { alignItems: 'center', marginBottom: 40 },
  iconCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', marginBottom: 24, shadowColor: '#00236f', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.1, shadowRadius: 16, elevation: 4 },
  title: { fontSize: 28, fontWeight: '800', color: '#191c1e', letterSpacing: -0.5, marginBottom: 8 },
  subtitle: { fontSize: 16, color: '#444651', textAlign: 'center', lineHeight: 24, paddingHorizontal: 20 },
  form: { gap: 16 },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 16, paddingHorizontal: 16, borderWidth: 1, borderColor: '#edeef0', height: 56 },
  inputIcon: { marginRight: 12 },
  input: { flex: 1, height: 56, fontSize: 15, color: '#191c1e', fontWeight: '500' },
  eyeBtn: { padding: 8 },
  button: { height: 60, backgroundColor: '#00236f', borderRadius: 18, justifyContent: 'center', alignItems: 'center', marginTop: 12, shadowColor: '#00236f', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.2, shadowRadius: 20, elevation: 6 },
  buttonContent: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  buttonText: { color: '#fff', fontSize: 13, fontWeight: '800', letterSpacing: 1.2 },
});
