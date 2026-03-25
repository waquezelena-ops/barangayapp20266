import { supabase } from './supabase';

export const StorageService = {
  /**
   * Upload an image to Supabase Storage
   * Centralized logic used by IdentityVerification, DocumentRequest, and OfflineSync
   */
  async uploadImage(uri: string, bucket: string, userId: string, type: string) {
    try {
      // Ensure bucket exists or just rely on existing ones
      const fileName = `${userId}/${type}_${Date.now()}.jpg`;
      
      // FIX: Use FileReader to get base64 then convert to ArrayBuffer
      // This is much more stable in React Native than fetch(uri).blob()
      const response = await fetch(uri);
      const blob = await response.blob();
      
      const arrayBuffer = await new Promise<ArrayBuffer>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64 = (reader.result as string).split(',')[1];
          // Manual base64 to arraybuffer conversion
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

      const { error } = await supabase.storage
        .from(bucket)
        .upload(fileName, arrayBuffer, { 
          contentType: 'image/jpeg',
          upsert: false 
        });
      
      if (error) throw error;
      const { data: { publicUrl } } = supabase.storage.from(bucket).getPublicUrl(fileName);
      return publicUrl;
    } catch (e: any) {
      console.error(`[StorageService] Upload error (${bucket}/${type}):`, e.message);
      return null;
    }
  }
};
