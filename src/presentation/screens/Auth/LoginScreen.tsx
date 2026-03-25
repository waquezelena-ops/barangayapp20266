import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Dimensions, Animated, Image, Easing, ScrollView } from 'react-native';
import { toastService } from '@core/services/toastService';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@core/context/AuthContext';
import { ShieldCheck, Mail, Lock, User, ArrowRight, Smartphone, Calendar, UserPlus, MapPin, Eye, EyeOff, Zap, CheckCircle2 } from 'lucide-react-native';
import * as Animatable from 'react-native-animatable';
import { supabase } from '@core/services/supabase';
import AddressPicker from '@presentation/components/AddressPicker';
import DateTimePicker from '@react-native-community/datetimepicker';
import { AudioService } from '@core/services/AudioService';

const { width } = Dimensions.get('window');

const PH_MOBILE_REGEX = /^09\d{9}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASS_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{6,}$/;

export default function LoginScreen({ onForgot }: { onForgot: () => void }) {
  // Login State
  const [loginId, setLoginId] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [showLoginPass, setShowLoginPass] = useState(false);

  // Signup State
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPass, setSignupPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [showSignupPass, setShowSignupPass] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [middleName, setMiddleName] = useState('');
  const [suffix, setSuffix] = useState('');
  const [username, setUsername] = useState('');
  const [mobile, setMobile] = useState('');
  const [birthday, setBirthday] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [address, setAddress] = useState<any>(null);
  
  const [isSignUp, setIsSignUp] = useState(false);
  const [signupStep, setSignupStep] = useState(0); // 0: Credentials, 1: Personal Info
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [validating, setValidating] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [uniqueness, setUniqueness] = useState<Record<string, boolean | 'checking'>>({});
  
  // Animation States
  const [showLogo, setShowLogo] = useState(true);
  const logoScale = useRef(new Animated.Value(1.2)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const formOpacity = useRef(new Animated.Value(0)).current;
  const formTranslateY = useRef(new Animated.Value(30)).current;
  const victoryOpacity = useRef(new Animated.Value(0)).current;
  const orb1 = useRef(new Animated.Value(0)).current;
  const orb2 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(orb1, { toValue: 1, duration: 4000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(orb1, { toValue: 0, duration: 4000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(orb2, { toValue: 1, duration: 6000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(orb2, { toValue: 0, duration: 6000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const { signIn, signUp, isDeviceTrusted, biometricEnabled, quickSignIn } = useAuth();

  const handleQuickLogin = async () => {
    setLoading(true);
    const { error } = await quickSignIn();
    setLoading(false);
    if (error) {
      toastService.show({ type: 'error', message: 'Biometric Failed', description: error });
    } else {
      toastService.show({ type: 'success', message: 'Welcome Back!', description: 'Quick login successful.' });
      runVictory();
    }
  };

  const runSplash = (holdTime = 1200) => {
    setShowLogo(true);
    formOpacity.setValue(0);
    formTranslateY.setValue(30);
    logoScale.setValue(1.2);
    logoOpacity.setValue(0);

    Animated.sequence([
      Animated.timing(logoOpacity, { toValue: 1, duration: 800, useNativeDriver: true }),
      Animated.delay(holdTime),
      Animated.parallel([
        Animated.timing(logoScale, { toValue: 0.5, duration: 800, easing: Easing.out(Easing.back(1.5)), useNativeDriver: true }),
        Animated.timing(logoOpacity, { toValue: 0, duration: 600, useNativeDriver: true })
      ])
    ]).start(() => {
      setShowLogo(false);
      Animated.parallel([
        Animated.timing(formOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.timing(formTranslateY, { toValue: 0, duration: 500, useNativeDriver: true })
      ]).start();
    });
  };

  useEffect(() => {
    runSplash();
  }, []);

  const clearSignupState = () => {
    setSignupEmail('');
    setSignupPass('');
    setConfirmPass('');
    setFirstName('');
    setLastName('');
    setMiddleName('');
    setSuffix('');
    setUsername('');
    setMobile('');
    setAddress(null);
    setSignupStep(0);
    setErrors({});
    setUniqueness({});
  };

  const checkUniqueness = async (field: 'username' | 'email' | 'mobilenumber', value: string) => {
    if (!value || value.length < 3) return;
    setUniqueness(prev => ({ ...prev, [field === 'mobilenumber' ? 'mobile' : field]: 'checking' }));
    try {
      const { data } = await supabase.from('profiles').select('id').eq(field, value).maybeSingle();
      setUniqueness(prev => ({ ...prev, [field === 'mobilenumber' ? 'mobile' : field]: !data }));
    } catch (e) {
      console.error(`Unique check failed for ${field}:`, e);
    }
  };

  const handleToggle = () => {
    Animated.parallel([
      Animated.timing(formOpacity, { toValue: 0, duration: 300, useNativeDriver: true }),
      Animated.timing(formTranslateY, { toValue: 20, duration: 300, useNativeDriver: true })
    ]).start(() => {
      setLoginId('');
      setLoginPass('');
      clearSignupState();
      setIsSignUp(!isSignUp);
      runSplash(400);
    });
  };

  const runVictory = () => {
    setIsSuccess(true);
    logoScale.setValue(0.5);
    logoOpacity.setValue(0);
    
    Animated.parallel([
       Animated.timing(formOpacity, { toValue: 0, duration: 400, useNativeDriver: true }),
       Animated.sequence([
          Animated.delay(200),
          Animated.parallel([
             Animated.timing(logoOpacity, { toValue: 1, duration: 600, useNativeDriver: true }),
             Animated.timing(logoScale, { toValue: 3, duration: 1500, easing: Easing.in(Easing.exp), useNativeDriver: true }),
             Animated.timing(victoryOpacity, { toValue: 1, duration: 800, useNativeDriver: true })
          ])
       ])
    ]).start();
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) setBirthday(selectedDate);
  };

  const validateStep0 = async () => {
    const newErrors: Record<string, string> = {};
    
    // Email Validation
    if (!signupEmail) newErrors.email = 'Email address is required';
    else if (!EMAIL_REGEX.test(signupEmail)) newErrors.email = 'Please enter a valid email address';

    // Username Validation
    if (!username) newErrors.username = 'Username is required';
    else if (username.length < 6) newErrors.username = 'Minimum 6 characters';

    // Password Validation
    if (!signupPass) newErrors.password = 'Security password is required';
    else if (!PASS_REGEX.test(signupPass)) newErrors.password = 'Must contain uppercase, lowercase, number, and 6+ characters';
    
    if (signupPass !== confirmPass) newErrors.confirm = 'Passwords do not match';

    if (uniqueness.username === false) newErrors.username = 'Username is already taken';
    if (uniqueness.email === false) newErrors.email = 'Email is already registered';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return false;
    }

    // Backup Uniqueness Checks (if they haven't blurred yet)
    setLoading(true);
    try {
      if (uniqueness.username === undefined) {
        const { data } = await supabase.from('profiles').select('id').eq('username', username).maybeSingle();
        if (data) newErrors.username = 'Username already taken';
      }
      if (uniqueness.email === undefined) {
        const { data } = await supabase.from('profiles').select('id').eq('email', signupEmail).maybeSingle();
        if (data) newErrors.email = 'Email already registered';
      }
    } catch (e) {
      console.error("Uniqueness check failed:", e);
    }
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setLoading(false);
      return false;
    }

    setLoading(false);
    return true;
  };

  const handleAuth = async () => {
    setErrors({});
    if (isSignUp) {
      if (signupStep === 0) {
        const isValid = await validateStep0();
        if (isValid) setSignupStep(1);
        return;
      }

      setLoading(true);
      const isAddressValid = address && address.region && address.province && address.city && address.barangay;
      
      if (!firstName || !lastName || !mobile || !isAddressValid || !birthday) {
        toastService.show({ type: 'error', title: 'FIELDS REQUIRED', message: 'Please fill in all required fields.' });
        setLoading(false);
        return;
      }

      if (!PH_MOBILE_REGEX.test(mobile)) {
        setErrors({ mobile: 'Please provide a valid 11-digit PH mobile (09XXXXXXXXX)' });
        setLoading(false);
        return;
      }

      if (uniqueness.mobile === false) {
        setErrors({ mobile: 'Mobile number already taken' });
        setLoading(false);
        return;
      }

      // Final Uniqueness Check for Mobile (if not blurred)
      if (uniqueness.mobile === undefined) {
        const { data: existingMobile } = await supabase.from('profiles').select('id').eq('mobilenumber', mobile).maybeSingle();
        if (existingMobile) {
          setErrors({ mobile: 'Mobile number already taken' });
          setLoading(false);
          return;
        }
      }

      try {
        const fullName = [firstName, middleName, lastName, suffix].filter(Boolean).join(' ');
        const { error } = await signUp(signupEmail, signupPass, {
          fullName,
          firstName,
          lastName,
          middleName,
          suffix,
          username,
          mobileNumber: mobile,
          birthday: birthday.toISOString().split('T')[0],
          address,
          role: 'resident',
          status: 'unverified',
          email: signupEmail // Ensure email is in metadata if needed
        }, false);
        
        setLoading(false);
        if (error) {
          toastService.show({ type: 'error', message: 'Registration Failed', description: error });
        } else {
          toastService.show({ type: 'success', message: 'Account Created', description: 'Registration successful! Please login.' });
          clearSignupState();
          setIsSignUp(false);
          runSplash(400);
        }
      } catch (error) {
        setLoading(false);
        toastService.show({ type: 'error', message: 'Registration Error', description: 'An unexpected error occurred.' });
      }
    } else {
      setLoading(true);
      if (!loginId || !loginPass) {
        toastService.show({ type: 'error', message: 'Required Fields', description: 'Please enter your credentials.' });
        setLoading(false);
        return;
      }
      try {
        const res = await signIn(loginId, loginPass);
        setLoading(false);
        if (res.error) {
          toastService.show({ type: 'error', message: 'Login Failed', description: res.error });
        } else {
          toastService.show({ type: 'success', message: 'Welcome!', description: 'Logged in successfully.' });
          runVictory();
        }
      } catch (error) {
        setLoading(false);
        toastService.show({ type: 'error', message: 'Login Error', description: 'An unexpected error occurred.' });
      }
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Animated.View style={[styles.orb, styles.orb1, { 
        transform: [
          { translateY: orb1.interpolate({ inputRange: [0, 1], outputRange: [0, 50] }) },
          { translateX: orb1.interpolate({ inputRange: [0, 1], outputRange: [0, 30] }) }
        ] 
      }]} />
      <Animated.View style={[styles.orb, styles.orb2, { 
        transform: [
          { translateY: orb2.interpolate({ inputRange: [0, 1], outputRange: [0, -40] }) },
          { translateX: orb2.interpolate({ inputRange: [0, 1], outputRange: [0, -20] }) }
        ] 
      }]} />

      {isSuccess && (
        <Animated.View style={[styles.victoryOverlay, { opacity: victoryOpacity }]}>
           <Text style={styles.welcomeText}>WELCOME HOME</Text>
           <Text style={styles.welcomeSub}>Barangay Sun Valley</Text>
        </Animated.View>
      )}

      {(showLogo || isSuccess) && (
        <View style={styles.splashContainer}>
          <Animated.Image 
            source={require('@assets/logo.png')}
            style={[styles.splashLogo, { opacity: logoOpacity, transform: [{ scale: logoScale }] }]}
          />
        </View>
      )}

      {!showLogo && !isSuccess && (
        <Animated.View style={[styles.flex, { opacity: formOpacity, transform: [{ translateY: formTranslateY }] }]}>
          <KeyboardAvoidingView 
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
            style={styles.flex}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
          >
            <ScrollView 
              contentContainerStyle={styles.scrollInner} 
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              <View style={styles.header}>
                <View style={styles.logoContainer}>
                  <Image source={require('@assets/logo.png')} style={styles.headerLogo} />
                </View>
                <Text style={styles.title}>{isSignUp ? 'Resident Registration' : 'Barangay Hub'}</Text>
                <Text style={styles.subtitle}>
                  {isSignUp ? 'Register to access community e-services.' : 'Sign in using Email, Username, or Mobile.'}
                </Text>
              </View>

              <View style={styles.form}>
                {isSignUp ? (
                  <>
                    <View style={styles.stepIndicator}>
                      <View style={[styles.stepDot, signupStep >= 0 && styles.activeDot]} />
                      <View style={[styles.stepLine, signupStep >= 1 && styles.activeLine]} />
                      <View style={[styles.stepDot, signupStep >= 1 && styles.activeDot]} />
                    </View>
                    
                    {signupStep === 0 ? (
                      <Animatable.View animation="fadeInRight" duration={400}>
                        <View style={[styles.inputWrapper, errors.username && styles.inputError]}>
                          <User size={20} color={errors.username ? "#ba1a1a" : "#757682"} style={styles.inputIcon} />
                          <TextInput 
                            placeholder="Nominate Username *" 
                            style={styles.input} 
                            value={username} 
                            onChangeText={(v) => { setUsername(v.toLowerCase().replace(/[^a-z0-9_]/g, '')); setErrors({}); }} 
                            onBlur={() => checkUniqueness('username', username)}
                            placeholderTextColor="#757682" 
                          />
                          {uniqueness.username === 'checking' && <ActivityIndicator size="small" color="#00236f" />}
                          {uniqueness.username === true && <CheckCircle2 size={18} color="#006c49" />}
                          {uniqueness.username === false && <ShieldCheck size={18} color="#ba1a1a" />}
                        </View>
                        {errors.username && <Text style={styles.errorLabel}>{errors.username}</Text>}

                        <View style={[styles.inputWrapper, errors.email && styles.inputError, { marginTop: 14 }]}>
                          <Mail size={20} color={errors.email ? "#ba1a1a" : "#757682"} style={styles.inputIcon} />
                          <TextInput 
                            placeholder="Email Address *" 
                            style={styles.input} 
                            autoCapitalize="none" 
                            value={signupEmail} 
                            onChangeText={(v) => { setSignupEmail(v); setErrors({}); }} 
                            onBlur={() => checkUniqueness('email', signupEmail)}
                            placeholderTextColor="#757682" 
                          />
                          {uniqueness.email === 'checking' && <ActivityIndicator size="small" color="#00236f" />}
                          {uniqueness.email === true && <CheckCircle2 size={18} color="#006c49" />}
                          {uniqueness.email === false && <ShieldCheck size={18} color="#ba1a1a" />}
                        </View>
                        {errors.email && <Text style={styles.errorLabel}>{errors.email}</Text>}

                        <View style={[styles.inputWrapper, errors.password && styles.inputError, { marginTop: 14 }]}>
                          <Lock size={20} color={errors.password ? "#ba1a1a" : "#757682"} style={styles.inputIcon} />
                          <TextInput placeholder="Create Password *" style={styles.input} secureTextEntry={!showSignupPass} value={signupPass} onChangeText={(v) => { setSignupPass(v); setErrors({}); }} placeholderTextColor="#757682" />
                          <TouchableOpacity onPress={() => setShowSignupPass(!showSignupPass)} style={styles.eyeBtn}>
                            {showSignupPass ? <EyeOff size={20} color="#757682" /> : <Eye size={20} color="#757682" />}
                          </TouchableOpacity>
                        </View>
                        {errors.password && <Text style={styles.errorLabel}>{errors.password}</Text>}

                        <View style={[styles.inputWrapper, errors.confirm && styles.inputError, { marginTop: 14 }]}>
                          <Lock size={20} color={errors.confirm ? "#ba1a1a" : "#757682"} style={styles.inputIcon} />
                          <TextInput placeholder="Reconfirm Password *" style={styles.input} secureTextEntry={!showSignupPass} value={confirmPass} onChangeText={(v) => { setConfirmPass(v); setErrors({}); }} placeholderTextColor="#757682" />
                        </View>
                        {errors.confirm && <Text style={styles.errorLabel}>{errors.confirm}</Text>}
                      </Animatable.View>
                    ) : (
                      <Animatable.View animation="fadeInRight" duration={400}>
                        <TouchableOpacity onPress={() => setSignupStep(0)} style={styles.backStep}>
                           <ArrowRight size={14} color="#00236f" style={{ transform: [{ rotate: '180deg' }] }} />
                           <Text style={styles.backStepText}>Back to Credentials</Text>
                        </TouchableOpacity>

                        <View style={styles.nameGrid}>
                          <View style={[styles.inputWrapper, { flex: 1 }]}>
                            <UserPlus size={18} color="#757682" style={styles.inputIcon} />
                            <TextInput placeholder="First Name *" style={styles.input} value={firstName} onChangeText={setFirstName} placeholderTextColor="#757682" />
                          </View>
                          <View style={[styles.inputWrapper, { flex: 1 }]}>
                            <TextInput placeholder="Last Name *" style={styles.input} value={lastName} onChangeText={setLastName} placeholderTextColor="#757682" />
                          </View>
                        </View>

                        <View style={[styles.nameGrid, { marginTop: 14 }]}>
                          <View style={[styles.inputWrapper, { flex: 1 }]}>
                            <TextInput placeholder="Middle Name" style={styles.input} value={middleName} onChangeText={setMiddleName} placeholderTextColor="#757682" />
                          </View>
                          <View style={[styles.inputWrapper, { flex: 1 }]}>
                            <TextInput placeholder="Suffix" style={styles.input} value={suffix} onChangeText={setSuffix} placeholderTextColor="#757682" />
                          </View>
                        </View>

                        <View style={[styles.inputWrapper, errors.mobile && styles.inputError, { marginTop: 14 }]}>
                          <Smartphone size={20} color={errors.mobile ? "#ba1a1a" : "#757682"} style={styles.inputIcon} />
                          <TextInput 
                            placeholder="Mobile Number *" 
                            style={styles.input} 
                            keyboardType="phone-pad" 
                            value={mobile} 
                            maxLength={11}
                            onChangeText={(v) => { setMobile(v.replace(/[^0-9]/g, '')); setErrors({}); }} 
                            onBlur={() => checkUniqueness('mobilenumber', mobile)}
                            placeholderTextColor="#757682" 
                          />
                          {uniqueness.mobile === 'checking' && <ActivityIndicator size="small" color="#00236f" />}
                          {uniqueness.mobile === true && <CheckCircle2 size={18} color="#006c49" />}
                          {uniqueness.mobile === false && <ShieldCheck size={18} color="#ba1a1a" />}
                        </View>
                        {errors.mobile && <Text style={styles.errorLabel}>{errors.mobile}</Text>}
                        
                        <TouchableOpacity style={[styles.inputWrapper, { marginTop: 14 }]} onPress={() => setShowDatePicker(true)}>
                          <Calendar size={20} color="#757682" style={styles.inputIcon} />
                          <View style={styles.input}>
                            <Text style={{ color: birthday ? '#191c1e' : '#757682', fontSize: 15, fontWeight: '500', paddingVertical: 14 }}>
                              {birthday ? birthday.toLocaleDateString() : 'Select Birthdate *'}
                            </Text>
                          </View>
                        </TouchableOpacity>

                        <View style={{ marginTop: 14 }}>
                          <AddressPicker onAddressChange={setAddress} />
                        </View>
                      </Animatable.View>
                    )}
                  </>
                ) : (
                  <>
                    <View style={styles.inputWrapper}>
                      <Smartphone size={20} color="#757682" style={styles.inputIcon} />
                      <TextInput placeholder="Email, Username, or Mobile" style={styles.input} autoCapitalize="none" value={loginId} onChangeText={setLoginId} placeholderTextColor="#757682" />
                    </View>
                    <View style={styles.inputWrapper}>
                      <Lock size={20} color="#757682" style={styles.inputIcon} />
                      <TextInput placeholder="Password" style={styles.input} secureTextEntry={!showLoginPass} value={loginPass} onChangeText={setLoginPass} placeholderTextColor="#757682" />
                      <TouchableOpacity onPress={() => setShowLoginPass(!showLoginPass)} style={styles.eyeBtn}>
                        {showLoginPass ? <EyeOff size={20} color="#757682" /> : <Eye size={20} color="#757682" />}
                      </TouchableOpacity>
                    </View>
                    <TouchableOpacity style={styles.forgotBtn} onPress={onForgot}><Text style={styles.forgotText}>Forgot Password?</Text></TouchableOpacity>
                    
                    {!isSignUp && isDeviceTrusted && (
                      <Animatable.View animation="fadeInUp" delay={200} style={{ marginTop: 20 }}>
                        <TouchableOpacity style={styles.quickBtn} onPress={handleQuickLogin}>
                          <View style={styles.quickInner}>
                            <Smartphone size={20} color="#001d4a" />
                            <Text style={styles.quickText}>QUICK LOGIN (BIOMETRIC / PIN)</Text>
                          </View>
                        </TouchableOpacity>
                      </Animatable.View>
                    )}
                  </>
                )}

                <Animatable.View animation="fadeInUp" delay={800}>
                  <TouchableOpacity style={styles.button} onPress={handleAuth} disabled={loading}>
                    {loading ? <ActivityIndicator color="#fff" /> : (
                      <View style={styles.buttonInner}>
                        <Text style={styles.buttonText}>{isSignUp ? (signupStep === 0 ? 'CONTINUE' : 'CREATE ACCOUNT') : 'SECURE LOGIN'}</Text>
                        <ArrowRight size={18} color="#fff" />
                      </View>
                    )}
                  </TouchableOpacity>
                </Animatable.View>
              </View>

              <TouchableOpacity style={styles.switchBtn} onPress={handleToggle}>
                <Text style={styles.switchText}>
                  {isSignUp ? 'Already a resident? ' : 'Not yet registered? '}
                  <Text style={styles.switchLink}>{isSignUp ? 'Login here' : 'Join Community'}</Text>
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </KeyboardAvoidingView>
        </Animated.View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fb' },
  splashContainer: { ...StyleSheet.absoluteFillObject, backgroundColor: '#f8f9fb', justifyContent: 'center', alignItems: 'center', zIndex: 10 },
  splashLogo: { width: 200, height: 200, resizeMode: 'contain' },
  flex: { flex: 1 },
  scrollInner: { flexGrow: 1, justifyContent: 'center', padding: 32, paddingBottom: 60 },
  header: { alignItems: 'center', marginBottom: 40 },
  logoContainer: { width: 90, height: 90, borderRadius: 45, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', marginBottom: 20, shadowColor: '#00236f', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.1, shadowRadius: 16, elevation: 4 },
  headerLogo: { width: 70, height: 70, resizeMode: 'contain' },
  title: { fontSize: 26, fontWeight: '800', color: '#191c1e', letterSpacing: -0.5 },
  subtitle: { fontSize: 14, color: '#444651', marginTop: 8, textAlign: 'center', lineHeight: 22 },
  form: { gap: 14 },
  nameGrid: { flexDirection: 'row', gap: 10 },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 16, paddingHorizontal: 16, borderWidth: 1, borderColor: '#edeef0' },
  inputIcon: { marginRight: 12 },
  input: { flex: 1, height: 52, fontSize: 15, color: '#191c1e', fontWeight: '500' },
  eyeBtn: { padding: 8 },
  button: { height: 60, backgroundColor: '#00236f', borderRadius: 18, justifyContent: 'center', alignItems: 'center', marginTop: 12 },
  buttonInner: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  buttonText: { color: '#fff', fontSize: 13, fontWeight: '800', letterSpacing: 1.2 },
  switchBtn: { marginTop: 32, alignSelf: 'center' },
  switchText: { color: '#444651', fontSize: 14, fontWeight: '500' },
  switchLink: { color: '#00236f', fontWeight: '700' },
  victoryOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: '#f8f9fb', justifyContent: 'center', alignItems: 'center', zIndex: 5 },
  welcomeText: { fontSize: 28, fontWeight: '800', color: '#00236f', letterSpacing: 2 },
  welcomeSub: { fontSize: 16, color: '#757682', marginTop: 8, fontWeight: '600' },
  forgotBtn: { alignSelf: 'flex-end', marginTop: 4, paddingVertical: 4 },
  forgotText: { color: '#00236f', fontSize: 13, fontWeight: '600' },
  orb: { position: 'absolute', width: 250, height: 250, borderRadius: 125, zIndex: -1, opacity: 0.1 },
  orb1: { top: -50, right: -50, backgroundColor: '#00236f' },
  orb2: { bottom: 100, left: -100, backgroundColor: '#ba1a1a', width: 300, height: 300, borderRadius: 150 },
  quickBtn: { backgroundColor: '#f0f3ff', borderRadius: 18, padding: 16, borderWidth: 1, borderColor: '#cad9f0', shadowColor: '#00236f', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  quickInner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12 },
  quickText: { color: '#001d4a', fontSize: 13, fontWeight: '800', letterSpacing: 0.5 },
  stepIndicator: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 24 },
  stepDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#edeef0' },
  activeDot: { backgroundColor: '#00236f' },
  stepLine: { width: 40, height: 2, backgroundColor: '#edeef0' },
  activeLine: { backgroundColor: '#00236f' },
  inputError: { borderColor: '#ba1a1a', backgroundColor: '#fffcfc' },
  errorLabel: { color: '#ba1a1a', fontSize: 11, fontWeight: '600', marginLeft: 4, marginTop: 4 },
  backStep: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 16 },
  backStepText: { color: '#00236f', fontSize: 12, fontWeight: '700' },
});
