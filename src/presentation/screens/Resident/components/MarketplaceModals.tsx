import React from 'react';
import { 
  View, Text, StyleSheet, TouchableOpacity, Image, 
  Modal, TextInput, ActivityIndicator, Alert, ScrollView 
} from 'react-native';
import { 
  X, MessageSquare, Sparkles 
} from 'lucide-react-native';

const catIcons = { 
  Produce: '🌿', Crafts: '🎨', Services: '⚡', 
  'Home Goods': '🏠', All: '✦' 
};

interface MarketplaceModalsProps {
  selectedItem: any;
  setSelectedItem: (item: any) => void;
  showPostModal: boolean;
  setShowPostModal: (s: boolean) => void;
  newListing: any;
  setNewListing: (l: any) => void;
  listingImage: string | null;
  pickImage: () => void;
  submitting: boolean;
  postListing: () => void;
}

export const MarketplaceModals: React.FC<MarketplaceModalsProps> = ({
  selectedItem, setSelectedItem, showPostModal, setShowPostModal,
  newListing, setNewListing, listingImage, pickImage, submitting, postListing
}) => {
  return (
    <>
      {/* Listing Detail Modal */}
      <Modal visible={!!selectedItem} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.detailContainer}>
            <Image
              source={selectedItem?.image_url ? { uri: selectedItem.image_url } : { uri: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=800' }}
              style={styles.detailImage}
            />
            <TouchableOpacity style={styles.closeDetail} onPress={() => setSelectedItem(null)}>
              <X size={22} color="#fff" />
            </TouchableOpacity>
            <View style={styles.detailContent}>
              <View style={styles.detailHeaderRow}>
                <View style={{ flex: 1 }}>
                  <View style={styles.detailCatBadge}>
                    <Text style={styles.detailCatText}>{selectedItem?.category}</Text>
                  </View>
                  <Text style={styles.detailTitle}>{selectedItem?.title}</Text>
                </View>
                <View style={styles.detailPriceBox}>
                  <Text style={styles.detailPriceLabel}>PRICE</Text>
                  <Text style={styles.detailPrice}>₱{Number(selectedItem?.price).toLocaleString()}</Text>
                </View>
              </View>
              <Text style={styles.detailDesc}>{selectedItem?.description || 'No description provided.'}</Text>
              <View style={styles.sellerCard}>
                <View style={styles.sellerAvatar}>
                  <Text style={styles.sellerInitial}>{selectedItem?.profiles?.fullname?.charAt(0)?.toUpperCase() || 'R'}</Text>
                </View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={styles.sellerName}>{selectedItem?.profiles?.fullname || 'Resident Seller'}</Text>
                  <Text style={styles.sellerInfo}>Community Seller</Text>
                </View>
                <TouchableOpacity
                  style={styles.contactBtn}
                  onPress={() => Alert.alert('Contact Seller', `Call or SMS: ${selectedItem?.profiles?.mobilenumber || 'No contact info'}`)}
                >
                  <MessageSquare size={20} color="#001d4a" />
                  <Text style={styles.contactBtnText}>Contact</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </Modal>

      {/* Post Listing Modal */}
      <Modal visible={showPostModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.formContainer}>
            <View style={styles.formHeader}>
              <View>
                <Text style={styles.formTitle}>List an Item</Text>
                <Text style={styles.formSub}>Share with the community</Text>
              </View>
              <TouchableOpacity style={styles.closeFormBtn} onPress={() => setShowPostModal(false)}>
                <X size={20} color="#757682" />
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
              {listingImage ? (
                <Image source={{ uri: listingImage }} style={styles.pickedImage} />
              ) : (
                <View style={{ alignItems: 'center', gap: 8 }}>
                  <Sparkles size={32} color="#001d4a" />
                  <Text style={styles.imagePickerText}>Tap to add a photo</Text>
                  <Text style={styles.imagePickerSub}>JPG or PNG · Max 5MB</Text>
                </View>
              )}
            </TouchableOpacity>

            <TextInput
              placeholder="Product Title *"
              style={styles.input}
              value={newListing.title}
              onChangeText={t => setNewListing({ ...newListing, title: t })}
              placeholderTextColor="#aaa"
            />
            <TextInput
              placeholder="Price ₱ *"
              keyboardType="numeric"
              style={styles.input}
              value={newListing.price}
              onChangeText={t => setNewListing({ ...newListing, price: t })}
              placeholderTextColor="#aaa"
            />
            <TextInput
              placeholder="Description (optional)"
              multiline
              numberOfLines={3}
              style={[styles.input, { height: 80, textAlignVertical: 'top' }]}
              value={newListing.description}
              onChangeText={t => setNewListing({ ...newListing, description: t })}
              placeholderTextColor="#aaa"
            />

            <Text style={styles.formCatLabel}>CATEGORY</Text>
            <View style={styles.formCats}>
              {['Produce', 'Crafts', 'Services', 'Home Goods'].map(cat => (
                <TouchableOpacity
                  key={cat}
                  style={[styles.formCatChip, newListing.category === cat && styles.formCatActive]}
                  onPress={() => setNewListing({ ...newListing, category: cat })}
                >
                  <Text style={[styles.formCatText, newListing.category === cat && styles.formCatTextActive]}>
                    {catIcons[cat as keyof typeof catIcons]} {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity style={[styles.submitBtn, submitting && styles.disabledBtn]} onPress={postListing} disabled={submitting}>
              {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitBtnText}>Post Listing</Text>}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' },
  detailContainer: { backgroundColor: '#fff', borderTopLeftRadius: 36, borderTopRightRadius: 36, overflow: 'hidden', maxHeight: '88%' },
  detailImage: { width: '100%', height: 280, resizeMode: 'cover' },
  closeDetail: { position: 'absolute', top: 18, right: 18, width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  detailContent: { padding: 24 },
  detailHeaderRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 16, marginBottom: 14 },
  detailCatBadge: { backgroundColor: '#e6f9f0', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 100, alignSelf: 'flex-start', marginBottom: 6 },
  detailCatText: { fontSize: 10, fontWeight: '900', color: '#006c49', letterSpacing: 0.8 },
  detailTitle: { fontSize: 22, fontWeight: '900', color: '#001d4a', letterSpacing: -0.5 },
  detailPriceBox: { alignItems: 'flex-end' },
  detailPriceLabel: { fontSize: 9, fontWeight: '800', color: '#757682', letterSpacing: 1 },
  detailPrice: { fontSize: 24, fontWeight: '900', color: '#001d4a' },
  detailDesc: { fontSize: 14, color: '#444651', lineHeight: 22, marginBottom: 20 },
  sellerCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f8f9fb', padding: 16, borderRadius: 20 },
  sellerAvatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#d1e3ff', justifyContent: 'center', alignItems: 'center' },
  sellerInitial: { fontSize: 18, fontWeight: '800', color: '#001d4a' },
  sellerName: { fontSize: 14, fontWeight: '800', color: '#001d4a' },
  sellerInfo: { fontSize: 11, color: '#757682', fontWeight: '600', marginTop: 2 },
  contactBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#f0f3ff', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 14 },
  contactBtnText: { fontSize: 13, fontWeight: '800', color: '#001d4a' },
  formContainer: { backgroundColor: '#fff', borderTopLeftRadius: 36, borderTopRightRadius: 36, padding: 24, paddingBottom: 40, maxHeight: '90%' },
  formHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  formTitle: { fontSize: 22, fontWeight: '900', color: '#001d4a' },
  formSub: { fontSize: 12, color: '#757682', fontWeight: '700', marginTop: 2 },
  closeFormBtn: { width: 36, height: 36, borderRadius: 12, backgroundColor: '#f3f4f6', justifyContent: 'center', alignItems: 'center' },
  imagePicker: { width: '100%', height: 150, borderRadius: 20, backgroundColor: '#f8f9fb', borderStyle: 'dashed', borderWidth: 2, borderColor: '#d1d5db', justifyContent: 'center', alignItems: 'center', marginBottom: 16, overflow: 'hidden' },
  pickedImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  imagePickerText: { fontSize: 14, fontWeight: '700', color: '#001d4a' },
  imagePickerSub: { fontSize: 11, color: '#757682' },
  input: { backgroundColor: '#f3f4f6', borderRadius: 14, padding: 15, fontSize: 14, fontWeight: '600', marginBottom: 12, color: '#191c1e', borderWidth: 1, borderColor: '#edeef0' },
  formCatLabel: { fontSize: 10, fontWeight: '900', color: '#757682', letterSpacing: 1, marginBottom: 10 },
  formCats: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 24 },
  formCatChip: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 14, backgroundColor: '#f3f4f6', borderWidth: 1, borderColor: '#edeef0' },
  formCatActive: { backgroundColor: '#001d4a', borderColor: '#001d4a' },
  formCatText: { fontSize: 13, fontWeight: '700', color: '#757682' },
  formCatTextActive: { color: '#fff' },
  submitBtn: { backgroundColor: '#001d4a', paddingVertical: 18, borderRadius: 18, alignItems: 'center' },
  submitBtnText: { color: '#fff', fontSize: 16, fontWeight: '900' },
  disabledBtn: { opacity: 0.5 },
});
