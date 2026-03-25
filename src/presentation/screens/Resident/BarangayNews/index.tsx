import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ChevronLeft, Newspaper, Calendar, ExternalLink } from 'lucide-react-native';
import * as Animatable from 'react-native-animatable';
import { BlurView } from 'expo-blur';

const { width } = Dimensions.get('window');

interface NewsItem {
  id: string;
  title: string;
  description: string;
  image_url: string;
  created_at: string;
}

export default function BarangayNews({ onBack, news }: { onBack: () => void; news: NewsItem[] }) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <BlurView intensity={80} style={StyleSheet.absoluteFill} tint="light" />
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <ChevronLeft size={22} color="#001d4a" />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>Barangay News</Text>
          <Text style={styles.headerSub}>Latest updates from Sun Valley</Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {news.length === 0 ? (
          <View style={styles.emptyState}>
            <Newspaper size={48} color="#c5c5d3" />
            <Text style={styles.emptyTitle}>No News Yet</Text>
            <Text style={styles.emptySub}>Official announcements and news will appear here.</Text>
          </View>
        ) : (
          news.map((item) => (
            <TouchableOpacity key={item.id} style={styles.newsCard} activeOpacity={0.9}>
              <Image 
                source={{ uri: item.image_url || 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800' }} 
                style={styles.newsImage} 
              />
              <LinearGradient 
                colors={['transparent', 'rgba(0,0,0,0.85)']} 
                style={styles.newsOverlay}
              >
                <Text style={styles.newsTitle}>{item.title}</Text>
                <View style={styles.newsMeta}>
                   <View style={styles.metaRow}>
                      <Calendar size={12} color="rgba(255,255,255,0.7)" />
                      <Text style={styles.metaText}>{new Date(item.created_at).toLocaleDateString()}</Text>
                   </View>
                </View>
              </LinearGradient>
              
              <View style={styles.newsInfo}>
                 <Text style={styles.newsDesc} numberOfLines={3}>{item.description}</Text>
                 <TouchableOpacity style={styles.readMoreBtn}>
                    <Text style={styles.readMoreText}>Read Article</Text>
                    <ExternalLink size={14} color="#00236f" />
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
  newsCard: { 
    backgroundColor: '#fff', 
    borderRadius: 24, 
    overflow: 'hidden', 
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.05,
    shadowRadius: 15,
    elevation: 3
  },
  newsImage: { width: '100%', height: 180 },
  newsOverlay: { 
    position: 'absolute', 
    top: 0, 
    left: 0, 
    right: 0, 
    height: 180, 
    padding: 20, 
    justifyContent: 'flex-end' 
  },
  newsTitle: { color: '#fff', fontSize: 18, fontWeight: '800', marginBottom: 4 },
  newsMeta: { flexDirection: 'row', alignItems: 'center' },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { color: 'rgba(255,255,255,0.7)', fontSize: 11, fontWeight: '600' },
  
  newsInfo: { padding: 20 },
  newsDesc: { fontSize: 14, color: '#444651', lineHeight: 20, marginBottom: 16 },
  readMoreBtn: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  readMoreText: { color: '#00236f', fontSize: 13, fontWeight: '800' },

  emptyState: { alignItems: 'center', marginTop: 100, gap: 16 },
  emptyStateTitle: { fontSize: 20, fontWeight: '800', color: '#191c1e' },
  emptyStateSub: { fontSize: 14, color: '#757682', textAlign: 'center', marginHorizontal: 40, lineHeight: 20 },
  emptyTitle: { fontSize: 20, fontWeight: '800', color: '#191c1e' },
  emptySub: { fontSize: 14, color: '#757682', textAlign: 'center', marginHorizontal: 40, lineHeight: 20 }
});
