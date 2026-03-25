import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Dimensions, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@core/context/AuthContext';
import { Mail, ArrowRight, ArrowLeft } from 'lucide-react-native';
import { toastService } from '@core/services/toastService';

const { width } = Dimensions.get('window');

export default function ForgotPasswordScreen({ onBack, onResetSent }: { onBack: () => void, onResetSent: (token: string) => void }) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const { requestPasswordReset } = useAuth();

  const handleRequest = async () => {
    if (!email) {
      toastService.show({
        type: 'error',
        message: 'Required',
        description: 'Please enter your email address.',
      });
      return;
    }
    setLoading(true);
    const { success, error, token } = await requestPasswordReset(email);
    setLoading(false);
    if (success) {
      toastService.show({
        type: 'success',
        message: 'Email Sent',
        description: 'Please check your inbox for the reset link.',
      });
      onResetSent(token || '');
    } else {
      toastService.show({
        type: 'error',
        message: 'Warning',
        description: error || 'Valid resident email required.',
      });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.flex}>
        <View style={styles.inner}>
          <TouchableOpacity style={styles.backBtn} onPress={onBack}>
            <ArrowLeft size={24} color="#00236f" />
          </TouchableOpacity>

          <View style={styles.header}>
            <View style={styles.iconCircle}>
              <Mail size={40} color="#00236f" />
            </View>
            <Text style={styles.title}>Forgot Password?</Text>
            <Text style={styles.subtitle}>Enter your email to receive a secure recovery link.</Text>
          </View>

          <View style={styles.form}>
            <View style={styles.inputWrapper}>
              <Mail size={20} color="#757682" style={styles.inputIcon} />
              <TextInput
                placeholder="Email Address"
                value={email}
                onChangeText={setEmail}
                style={styles.input}
                autoCapitalize="none"
                keyboardType="email-address"
                placeholderTextColor="#757682"
              />
            </View>

            <TouchableOpacity style={styles.button} onPress={handleRequest} disabled={loading}>
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <View style={styles.buttonContent}>
                  <Text style={styles.buttonText}>SEND RECOVERY LINK</Text>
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
  backBtn: { position: 'absolute', top: 20, left: 24, padding: 10 },
  header: { alignItems: 'center', marginBottom: 40 },
  iconCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', marginBottom: 24, shadowColor: '#00236f', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.1, shadowRadius: 16, elevation: 4 },
  title: { fontSize: 28, fontWeight: '800', color: '#191c1e', letterSpacing: -0.5, marginBottom: 8 },
  subtitle: { fontSize: 16, color: '#444651', textAlign: 'center', lineHeight: 24, paddingHorizontal: 20 },
  form: { gap: 16 },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 16, paddingHorizontal: 16, borderWidth: 1, borderColor: '#edeef0', height: 56 },
  inputIcon: { marginRight: 12 },
  input: { flex: 1, height: 56, fontSize: 15, color: '#191c1e', fontWeight: '500' },
  button: { height: 60, backgroundColor: '#00236f', borderRadius: 18, justifyContent: 'center', alignItems: 'center', marginTop: 12, shadowColor: '#00236f', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.2, shadowRadius: 20, elevation: 6 },
  buttonContent: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  buttonText: { color: '#fff', fontSize: 13, fontWeight: '800', letterSpacing: 1.2 },
});
