import React from 'react';
import { 
  View, Text, StyleSheet, TouchableOpacity, TextInput, Animated, FlatList 
} from 'react-native';
import { Search, Plus, ChevronLeft } from 'lucide-react-native';
import * as Animatable from 'react-native-animatable';
import { BlurView } from 'expo-blur';
import { useAuth } from '@core/context/AuthContext';
import { MarketplaceList } from '../components/MarketplaceList';
import { MarketplaceModals } from '../components/MarketplaceModals';
import { useMarketplace } from '../hooks/useMarketplace';

const catIcons = { Produce: '🌿', Crafts: '🎨', Services: '⚡', 'Home Goods': '🏠', All: '✦' };
const categories = ['All', 'Produce', 'Crafts', 'Services', 'Home Goods'];

export default function Marketplace({ onBack, hideHeader = false }: { onBack: () => void, hideHeader?: boolean }) {
  const { profile } = useAuth();
  const {
    loading, listings, search, setSearch, category, setCategory,
    showPostModal, setShowPostModal, selectedItem, setSelectedItem,
    submitting, newListing, setNewListing, listingImage, setListingImage,
    queuedItems, listKey, headerAnim,
    pickImage, postListing
  } = useMarketplace(profile);

  return (
    <View style={styles.container}>
      {/* Header */}
      {!hideHeader && (
        <View style={styles.subViewHeader}>
          <BlurView intensity={80} style={StyleSheet.absoluteFill} tint="light" />
          <TouchableOpacity style={styles.subViewBack} onPress={onBack}>
            <ChevronLeft size={22} color="#001d4a" />
          </TouchableOpacity>
          <Text style={styles.subViewTitle}>Marketplace</Text>
          <TouchableOpacity 
            style={styles.plusBtn}
            onPress={() => setShowPostModal(true)}
          >
            <Plus size={24} color="#fff" />
          </TouchableOpacity>
        </View>
      )}

      {hideHeader && (
        <View style={styles.tabHeader}>
          <View>
            <Text style={styles.tabTitle}>Marketplace</Text>
            <Text style={styles.tabSub}>BUY & SELL WITHIN SUN VALLEY</Text>
          </View>
          <TouchableOpacity 
            style={styles.plusBtnSmall}
            onPress={() => setShowPostModal(true)}
          >
            <Plus size={20} color="#fff" />
          </TouchableOpacity>
        </View>
      )}

      {/* Search + Filter */}
      <Animated.View style={[styles.header, { opacity: headerAnim, transform: [{ translateY: headerAnim.interpolate({ inputRange: [0, 1], outputRange: [-20, 0] }) }] }]}>
        <View style={styles.searchBar}>
          <Search size={18} color="#757682" />
          <TextInput
            placeholder="Search items..."
            placeholderTextColor="#aaa"
            style={styles.searchInput}
            value={search}
            onChangeText={setSearch}
          />
        </View>

        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={categories}
          contentContainerStyle={styles.catList}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.catChip, category === item && styles.catChipActive]}
              onPress={() => setCategory(item)}
            >
              <Text style={[styles.catText, category === item && styles.catTextActive]}>
                {catIcons[item as keyof typeof catIcons]} {item}
              </Text>
            </TouchableOpacity>
          )}
          keyExtractor={item => item}
        />
      </Animated.View>

      {/* List Feed */}
      <MarketplaceList 
        loading={loading} listings={listings} queuedItems={queuedItems} 
        listKey={listKey} search={search} category={category} 
        onSelectItem={setSelectedItem} 
      />

      {/* Modals */}
      <MarketplaceModals 
        selectedItem={selectedItem} setSelectedItem={setSelectedItem}
        showPostModal={showPostModal} setShowPostModal={setShowPostModal}
        newListing={newListing} setNewListing={setNewListing}
        listingImage={listingImage} pickImage={pickImage}
        submitting={submitting} postListing={postListing}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fb' },
  subViewHeader: { height: 72, flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.7)', borderBottomWidth: 1, borderBottomColor: 'rgba(0,0,0,0.05)', paddingHorizontal: 20 },
  subViewBack: { width: 40, height: 40, borderRadius: 14, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', marginRight: 12, elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8 },
  subViewTitle: { fontSize: 20, fontWeight: '900', color: '#001d4a', flex: 1, letterSpacing: -0.5 },
  plusBtn: { width: 44, height: 44, borderRadius: 16, backgroundColor: '#001d4a', justifyContent: 'center', alignItems: 'center', elevation: 4 },
  tabHeader: { height: 70, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 15, justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: '#f3f4f6', backgroundColor: '#fff' },
  tabTitle: { fontSize: 24, fontWeight: '900', color: '#001d4a' },
  tabSub: { fontSize: 10, fontWeight: '800', color: '#757682', letterSpacing: 1 },
  plusBtnSmall: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#001d4a', justifyContent: 'center', alignItems: 'center' },
  header: { padding: 20, paddingTop: 10 },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 20, paddingHorizontal: 16, height: 56, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 3, marginBottom: 20 },
  searchInput: { flex: 1, fontSize: 14, fontWeight: '600', color: '#191c1e', marginLeft: 8 },
  catList: { paddingHorizontal: 0, gap: 8 },
  catChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 100, backgroundColor: '#f3f4f6', borderWidth: 1, borderColor: '#f0f1f3' },
  catChipActive: { backgroundColor: '#001d4a', borderColor: '#001d4a' },
  catText: { fontSize: 12, fontWeight: '800', color: '#757682' },
  catTextActive: { color: '#fff' },
});
