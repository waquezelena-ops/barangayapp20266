import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { ShieldCheck, Info, CheckCircle as CheckCircle2, XCircle } from 'lucide-react-native';
import * as Animatable from 'react-native-animatable';
import { LinearGradient } from 'expo-linear-gradient';

interface VerificationStatusProps {
  currentStatus: 'none' | 'pending' | 'verified' | 'rejected';
  verificationResult: any;
  onBack: () => void;
  onRestart: () => void;
}

export const VerificationStatus: React.FC<VerificationStatusProps> = ({ 
  currentStatus, 
  verificationResult, 
  onBack, 
  onRestart 
}) => {
  let icon = <ActivityIndicator size="large" color="#fff" />;
  let title = "Verification Under Review";
  let sub = "We are currently reviewing your identity documents. This usually takes 24-48 hours.";
  let color = "#00236f";
  
  if (currentStatus === 'verified') {
    icon = <ShieldCheck size={48} color="#fff" />; 
    title = "Account Verified";
    sub = "Your identity has been successfully verified. You now have full access to all services."; 
    color = "#007a5e";
  } else if (currentStatus === 'rejected') {
    icon = <XCircle size={40} color="#ba1a1a" />;
    title = "Verification Rejected";
    sub = verificationResult?.extracted_details?.rejection_reason || "Your application was rejected due to unclear documents. Please try again.";
    color = "#ba1a1a";
  }

  return (
    <Animatable.View animation="fadeInUp" duration={800} style={styles.statusContainer}>
      <LinearGradient
        colors={[color + '10', color + '05', '#fff']}
        style={styles.statusGradient}
      >
        <Animatable.View 
          animation="pulse" 
          iterationCount="infinite" 
          duration={2000}
          style={[styles.statusIconCircle, { backgroundColor: color }]}
        >
          {icon}
        </Animatable.View>

        <Text style={[styles.statusTitle, { color }]}>{title}</Text>
        <Text style={styles.statusSub}>{sub}</Text>

        <View style={styles.timelineContainer}>
           <Animatable.View animation="fadeInLeft" delay={400} style={styles.timelineItem}>
              <View style={[styles.timelineNode, { backgroundColor: '#007a5e' }]}>
                 <CheckCircle2 size={14} color="#fff" />
              </View>
              <Text style={styles.timelineText}>Application Received</Text>
           </Animatable.View>
           
           <Animatable.View animation="fadeIn" delay={600} style={styles.timelineConnector} />
           
           <Animatable.View animation="fadeInLeft" delay={800} style={styles.timelineItem}>
              <View style={[styles.timelineNode, { backgroundColor: currentStatus === 'pending' ? '#00236f' : currentStatus === 'verified' ? '#007a5e' : '#edeef0' }]}>
                 {currentStatus === 'verified' ? <CheckCircle2 size={14} color="#fff" /> : <ActivityIndicator size="small" color="#fff" />}
              </View>
              <View>
                 <Text style={[styles.timelineText, currentStatus === 'pending' && { color: '#00236f', fontWeight: '800' }]}>Official Review</Text>
                 {currentStatus === 'pending' && <Text style={styles.timelineSubText}>Staff checking documents...</Text>}
              </View>
           </Animatable.View>

           <Animatable.View animation="fadeIn" delay={1000} style={styles.timelineConnector} />

           <Animatable.View animation="fadeInLeft" delay={1200} style={styles.timelineItem}>
              <View style={[styles.timelineNode, { backgroundColor: currentStatus === 'verified' ? '#007a5e' : currentStatus === 'rejected' ? '#ba1a1a' : '#edeef0' }]}>
                 {currentStatus === 'verified' ? <ShieldCheck size={14} color="#fff" /> : <ShieldCheck size={14} color="#757682" />}
              </View>
              <Text style={styles.timelineText}>Final Decision</Text>
           </Animatable.View>
        </View>

        <View style={styles.infoBox}>
           <Info size={18} color="#00236f" />
           <Text style={styles.infoText}>Estimated completion: Max 48 hours</Text>
        </View>

        {currentStatus === 'rejected' ? (
          <TouchableOpacity style={styles.retryBtn} onPress={onRestart}>
            <Text style={styles.retryBtnText}>Fix Issues & Re-submit</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.doneBtn} onPress={onBack}>
            <Text style={styles.doneBtnText}>Return to Dashboard</Text>
          </TouchableOpacity>
        )}
      </LinearGradient>
    </Animatable.View>
  );
};

const styles = StyleSheet.create({
  statusContainer: { flex: 1, borderRadius: 32, overflow: 'hidden', backgroundColor: '#fff', elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.1, shadowRadius: 20 },
  statusGradient: { flex: 1, padding: 32, alignItems: 'center' },
  statusIconCircle: { width: 100, height: 100, borderRadius: 50, justifyContent: 'center', alignItems: 'center', marginBottom: 24, elevation: 4 },
  statusTitle: { fontSize: 24, fontWeight: '900', textAlign: 'center', marginBottom: 12 },
  statusSub: { fontSize: 15, color: '#444651', textAlign: 'center', lineHeight: 22, opacity: 0.8, marginBottom: 40 },
  timelineContainer: { width: '100%', paddingHorizontal: 12, marginBottom: 40 },
  timelineItem: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  timelineNode: { width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center', zIndex: 1 },
  timelineConnector: { width: 2, height: 30, backgroundColor: '#edeef0', marginLeft: 13, marginVertical: -4 },
  timelineText: { fontSize: 15, fontWeight: '700', color: '#191c1e' },
  timelineSubText: { fontSize: 12, color: '#00236f', fontWeight: '600', marginTop: 2 },
  infoBox: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#f0f3ff', padding: 16, borderRadius: 16, width: '100%', marginBottom: 32 },
  infoText: { flex: 1, fontSize: 13, color: '#00236f', fontWeight: '700' },
  retryBtn: { width: '100%', height: 60, borderRadius: 30, backgroundColor: '#ba1a1a', justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  retryBtnText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  doneBtn: { width: '100%', height: 60, borderRadius: 30, backgroundColor: '#f3f4f6', justifyContent: 'center', alignItems: 'center' },
  doneBtnText: { color: '#191c1e', fontSize: 16, fontWeight: '800' },
});
