import { useState, useEffect, useRef } from 'react';
import { Animated, Alert } from 'react-native';
import { supabase } from '@core/services/supabase';
import { OfflineSyncService } from '@core/services/OfflineSyncService';
import { toastService } from '@core/services/toastService';
import * as ImagePicker from 'expo-image-picker';

export function useMarketplace(profile: any) {
  const [loading, setLoading] = useState(true);
  const [listings, setListings] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [showPostModal, setShowPostModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);
  const [newListing, setNewListing] = useState({ title: '', description: '', price: '', category: 'Produce' });
  const [listingImage, setListingImage] = useState<string | null>(null);
  const [queuedItems, setQueuedItems] = useState<any[]>([]);
  const [listKey, setListKey] = useState(0);

  const headerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(headerAnim, { toValue: 1, duration: 500, useNativeDriver: true }).start();
    fetchListings();
    loadQueue();
  }, [category]);

  const loadQueue = async () => {
    const queue = await OfflineSyncService.getQueue();
    const filtered = queue.filter(q => q.table === 'marketplace_listings')
                          .map(q => ({ 
                            ...q.data, 
                            queuedAt: q.queuedAt, 
                            isOffline: true, 
                            profiles: { fullname: profile?.fullName || 'You' } 
                          }));
    setQueuedItems(filtered);
  };

  const fetchListings = async () => {
    try {
      setLoading(true);
      let query = supabase
        .from('marketplace_listings')
        .select('*, profiles(fullname, mobilenumber)')
        .eq('status', 'available')
        .order('created_at', { ascending: false });
      
      if (category !== 'All') query = query.eq('category', category);
      
      const { data, error } = await query;
      if (error) throw error;
      setListings(data || []);
      setListKey(k => k + 1);
    } catch (e: any) {
      console.error('Marketplace fetch error:', e.message);
    } finally {
      setLoading(false);
    }
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ 
      mediaTypes: ['images'], 
      allowsEditing: true, 
      aspect: [4, 3], 
      quality: 0.6 
    });
    if (!result.canceled) setListingImage(result.assets[0].uri);
  };

  const postListing = async () => {
    if (!profile || !newListing.title || !newListing.price) {
      Alert.alert('Missing Info', 'Please provide a title and price.');
      return;
    }
    setSubmitting(true);
    try {
      let publicUrl = null;
      if (listingImage) {
        const fileExt = listingImage.split('.').pop() || 'jpg';
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `marketplace/${profile.id}/${fileName}`;
        
        const response = await fetch(listingImage);
        const blob = await response.blob();
        
        const arrayBuffer = await new Promise<ArrayBuffer>((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            const base64 = (reader.result as string).split(',')[1];
            const binaryString = atob(base64);
            const len = binaryString.length;
            const bytes = new Uint8Array(len);
            for (let i = 0; i < len; i++) {
              bytes[i] = binaryString.charCodeAt(i);
            }
            resolve(bytes.buffer);
          };
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });

        const { error: uploadError } = await supabase.storage
          .from('documents')
          .upload(filePath, arrayBuffer, {
            contentType: `image/${fileExt}`,
            upsert: true
          });
        if (uploadError) throw uploadError;
        const { data: urlData } = supabase.storage.from('documents').getPublicUrl(filePath);
        publicUrl = urlData.publicUrl;
      }

      const { error } = await supabase.from('marketplace_listings').insert({
        seller_id: profile.id, title: newListing.title, description: newListing.description,
        price: parseFloat(newListing.price), category: newListing.category,
        image_url: publicUrl, status: 'available'
      });

      if (error) throw error;
      Alert.alert('✓ Listed!', 'Your item is now live in the community marketplace!');
      setShowPostModal(false);
      setNewListing({ title: '', description: '', price: '', category: 'Produce' });
      setListingImage(null);
      fetchListings();
    } catch (e: any) {
      const requestData = {
        seller_id: profile.id, title: newListing.title, description: newListing.description,
        price: parseFloat(newListing.price), category: newListing.category,
        image_url: listingImage,
        status: 'available'
      };
      
      const queued = await OfflineSyncService.queueRequest('marketplace_listings', requestData);
      if (queued) {
        toastService.show({ type: 'info', title: 'OFFLINE MODE', message: 'Item saved locally and will sync when online.' });
        setShowPostModal(false);
        setNewListing({ title: '', description: '', price: '', category: 'Produce' });
        setListingImage(null);
        loadQueue();
      } else {
        Alert.alert('Error', 'Failed to save listing locally.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return {
    loading, listings, search, setSearch, category, setCategory,
    showPostModal, setShowPostModal, selectedItem, setSelectedItem,
    submitting, newListing, setNewListing, listingImage, setListingImage,
    queuedItems, listKey, headerAnim,
    fetchListings, loadQueue, pickImage, postListing
  };
}
