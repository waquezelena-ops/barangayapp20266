import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ChevronLeft, Zap, Calendar, Award } from 'lucide-react-native';
import * as Animatable from 'react-native-animatable';
import { BlurView } from 'expo-blur';

const { width } = Dimensions.get('window');

interface Project {
  id: string;
  title: string;
  description: string;
  status: string;
  image_url: string;
  created_at: string;
}

export default function SKProjects({ onBack, projects }: { onBack: () => void; projects: Project[] }) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <BlurView intensity={80} style={StyleSheet.absoluteFill} tint="light" />
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <ChevronLeft size={22} color="#001d4a" />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>SK Projects</Text>
          <Text style={styles.headerSub}>Youth-led initiatives for Sun Valley</Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {projects.length === 0 ? (
          <View style={styles.emptyState}>
            <Zap size={48} color="#c5c5d3" />
            <Text style={styles.emptyTitle}>Youth Power Loading...</Text>
            <Text style={styles.emptySub}>The Sangguniang Kabataan is planning new activities. Stay tuned!</Text>
          </View>
        ) : (
          projects.map((project) => (
            <TouchableOpacity key={project.id} style={styles.projectCard} activeOpacity={0.9}>
              <Image 
                source={{ uri: project.image_url || 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800' }} 
                style={styles.projectImage} 
              />
              <LinearGradient 
                colors={['transparent', 'rgba(0,35,111,0.85)']} 
                style={styles.projectOverlay}
              >
                <View style={styles.statusBadge}>
                   <Text style={styles.statusText}>{project.status.toUpperCase()}</Text>
                </View>
                <Text style={styles.projectTitle}>{project.title}</Text>
                <Text style={styles.projectDesc} numberOfLines={2}>{project.description}</Text>
              </LinearGradient>
              
              <View style={styles.projectInfo}>
                 <View style={styles.infoRow}>
                    <Calendar size={14} color="#757682" />
                    <Text style={styles.infoText}>Posted: {new Date(project.created_at).toLocaleDateString()}</Text>
                 </View>
                 <TouchableOpacity style={styles.detailsBtn}>
                    <Award size={14} color="#fff" style={{ marginRight: 6 }} />
                    <Text style={styles.detailsBtnText}>Support Project</Text>
                 </TouchableOpacity>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fb' },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingHorizontal: 20, 
    height: 72, 
    backgroundColor: 'rgba(255,255,255,0.7)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
    gap: 16
  },
  backBtn: { width: 40, height: 40, borderRadius: 14, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8 },
  headerTitle: { fontSize: 20, fontWeight: '900', color: '#001d4a' },
  headerSub: { fontSize: 11, fontWeight: '800', color: '#757682', letterSpacing: 0.5, textTransform: 'uppercase', marginTop: 2 },
  
  scrollContent: { padding: 20, paddingBottom: 100 },
  projectCard: { 
    backgroundColor: '#fff', 
    borderRadius: 24, 
    overflow: 'hidden', 
    marginBottom: 24,
    shadowColor: '#001d4a',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 15,
    elevation: 3
  },
  projectImage: { width: '100%', height: 200 },
  projectOverlay: { 
    position: 'absolute', 
    top: 0, 
    left: 0, 
    right: 0, 
    height: 200, 
    padding: 20, 
    justifyContent: 'flex-end' 
  },
  statusBadge: { 
    position: 'absolute', 
    top: 20, 
    left: 20, 
    backgroundColor: 'rgba(212,107,8,0.9)', 
    paddingHorizontal: 10, 
    paddingVertical: 4, 
    borderRadius: 8 
  },
  statusText: { color: '#fff', fontSize: 10, fontWeight: '900', letterSpacing: 1 },
  projectTitle: { color: '#fff', fontSize: 18, fontWeight: '800', marginBottom: 6 },
  projectDesc: { color: 'rgba(255,255,255,0.8)', fontSize: 13, lineHeight: 18 },
  
  projectInfo: { padding: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  infoText: { fontSize: 12, color: '#757682', fontWeight: '600' },
  detailsBtn: { backgroundColor: '#00236f', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12, flexDirection: 'row', alignItems: 'center' },
  detailsBtnText: { color: '#fff', fontSize: 12, fontWeight: '800' },

  emptyState: { alignItems: 'center', marginTop: 100, gap: 16 },
  emptyTitle: { fontSize: 20, fontWeight: '800', color: '#191c1e' },
  emptySub: { fontSize: 14, color: '#757682', textAlign: 'center', marginHorizontal: 40, lineHeight: 20 }
});
