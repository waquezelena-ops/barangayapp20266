import React from 'react';
import { 
  View, Text, StyleSheet, TouchableOpacity, Image, 
  ActivityIndicator, FlatList, Dimensions, Animated 
} from 'react-native';
import { Package } from 'lucide-react-native';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 52) / 2;

const catIcons = { 
  Produce: '🌿', Crafts: '🎨', Services: '⚡', 
  'Home Goods': '🏠', All: '✦' 
};

interface MarketplaceListProps {
  loading: boolean;
  listings: any[];
  queuedItems: any[];
  listKey: number;
  search: string;
  category: string;
  onSelectItem: (item: any) => void;
}

const AnimatedCard = ({ children, index }: { children: React.ReactNode; index: number }) => {
  const opacity = React.useRef(new Animated.Value(0)).current;
  const translateY = React.useRef(new Animated.Value(28)).current;

  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { 
        toValue: 1, duration: 380, delay: index * 70, useNativeDriver: true 
      }),
      Animated.spring(translateY, { 
        toValue: 0, tension: 90, friction: 12, delay: index * 70, useNativeDriver: true 
      }),
    ]).start();
  }, []);

  return (
    <Animated.View style={{ opacity, transform: [{ translateY }] }}>
      {children}
    </Animated.View>
  );
};

export const MarketplaceList: React.FC<MarketplaceListProps> = ({
  loading, listings, queuedItems, listKey, search, category, onSelectItem
}) => {
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#001d4a" />
        <Text style={styles.loadingText}>Finding great deals...</Text>
      </View>
    );
  }

  const data = [...queuedItems, ...listings.filter(i => i.title.toLowerCase().includes(search.toLowerCase()))];

  const renderItem = ({ item, index }: any) => (
    <AnimatedCard index={index}>
      <TouchableOpacity style={styles.card} onPress={() => onSelectItem(item)} activeOpacity={0.88}>
        <View style={styles.cardImgWrap}>
          <Image
            source={item.image_url ? { uri: item.image_url } : { uri: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600' }}
            style={styles.cardImage}
          />
          <View style={styles.categoryTagOverlay}>
            <Text style={styles.categoryTagText}>
              {catIcons[item.category as keyof typeof catIcons] || '•'} {item.category}
            </Text>
          </View>
        </View>
        <View style={styles.cardContent}>
          <Text style={styles.cardTitle} numberOfLines={2}>{item.title}</Text>
          <Text style={styles.cardPrice}>₱{Number(item.price).toLocaleString()}</Text>
          <Text style={styles.cardSeller} numberOfLines={1}>by {item.profiles?.fullname || 'Resident'}</Text>
        </View>
      </TouchableOpacity>
    </AnimatedCard>
  );

  return (
    <FlatList
      key={listKey}
      data={data}
      numColumns={2}
      contentContainerStyle={styles.grid}
      renderItem={renderItem}
      keyExtractor={(item, idx) => item.id || idx.toString()}
      showsVerticalScrollIndicator={false}
      ListHeaderComponent={
        <Text style={styles.resultsLabel}>
          {listings.length} {category === 'All' ? 'All Items' : category} {listings.length === 1 ? 'Listing' : 'Listings'}
        </Text>
      }
      ListEmptyComponent={
        <View style={styles.emptyContainer}>
          <Package size={56} color="#c5c5d3" />
          <Text style={styles.emptyTitle}>Nothing here yet</Text>
          <Text style={styles.emptyText}>Be the first to list something in this category!</Text>
        </View>
      }
    />
  );
};

const styles = StyleSheet.create({
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16 },
  loadingText: { fontSize: 14, fontWeight: '700', color: '#757682' },
  grid: { padding: 16, paddingBottom: 120 },
  resultsLabel: { fontSize: 13, fontWeight: '900', color: '#757682', letterSpacing: 0.5, paddingHorizontal: 4, paddingBottom: 12, textTransform: 'uppercase' },
  card: { width: CARD_WIDTH, margin: 6, backgroundColor: '#fff', borderRadius: 24, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.07, shadowRadius: 18, elevation: 5 },
  cardImgWrap: { position: 'relative' },
  cardImage: { width: '100%', height: 148, resizeMode: 'cover' },
  categoryTagOverlay: { position: 'absolute', top: 10, left: 10, backgroundColor: 'rgba(0,0,0,0.55)', paddingHorizontal: 9, paddingVertical: 4, borderRadius: 100 },
  categoryTagText: { fontSize: 10, fontWeight: '800', color: '#fff' },
  cardContent: { padding: 14 },
  cardTitle: { fontSize: 14, fontWeight: '800', color: '#191c1e', lineHeight: 19, marginBottom: 6 },
  cardPrice: { fontSize: 18, fontWeight: '900', color: '#001d4a', letterSpacing: -0.5, marginBottom: 4 },
  cardSeller: { fontSize: 11, color: '#757682', fontWeight: '700' },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', marginTop: 80, gap: 12 },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: '#444651' },
  emptyText: { fontSize: 13, color: '#757682', textAlign: 'center', maxWidth: 260 },
});
