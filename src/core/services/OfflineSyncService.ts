import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from './supabase';

const SYNC_QUEUE_KEY = '@app_sync_queue';

export interface QueuedRequest {
  table: string;
  data: any;
  queuedAt: string;
  conflictColumns?: string;
}

export const OfflineSyncService = {
  /**
   * Add a request to the generic offline queue
   */
  async queueRequest(table: string, data: any, conflictColumns?: string) {
    try {
      const existingQueue = await this.getQueue();
      const newQueue: QueuedRequest[] = [
        ...existingQueue, 
        { table, data, queuedAt: new Date().toISOString(), conflictColumns }
      ];
      await AsyncStorage.setItem(SYNC_QUEUE_KEY, JSON.stringify(newQueue));
      console.log(`[OfflineSync] Request for '${table}' queued locally.`);
      return true;
    } catch (e) {
      console.error("[OfflineSync] Error queuing request:", e);
      return false;
    }
  },

  /**
   * Get all queued requests
   */
  async getQueue(): Promise<QueuedRequest[]> {
    try {
      const data = await AsyncStorage.getItem(SYNC_QUEUE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      return [];
    }
  },

  /**
   * Get queued items for a specific table
   */
  async getQueueByTable(table: string): Promise<QueuedRequest[]> {
    const queue = await this.getQueue();
    return queue.filter(item => item.table === table);
  },

  /**
   * Get items older than 48 hours
   */
  async getStuckItems(): Promise<QueuedRequest[]> {
    const queue = await this.getQueue();
    return queue.filter(item => {
      const diff = new Date().getTime() - new Date(item.queuedAt).getTime();
      return diff > 48 * 60 * 60 * 1000;
    });
  },

  /**
   * Attempt to sync all queued requests to Supabase
   */
  async syncQueue() {
    const queue = await this.getQueue();
    if (queue.length === 0) return { success: true, count: 0 };

    const { StorageService } = require('./StorageService');

    console.log(`[OfflineSync] Attempting to sync ${queue.length} items...`);
    const successfulIds: string[] = [];
    
    for (const item of queue) {
      try {
        let error;
        const data = { ...item.data };

        // 1. Handle image uploads if present
        const imageFields = [
          { field: 'file_url', bucket: 'health_docs' },
          { field: 'prescription_url', bucket: 'health_docs' },
          { field: 'payment_screenshot_url', bucket: 'payments' },
          { field: 'id_url', bucket: 'verification-docs' },
          { field: 'bill_url', bucket: 'verification-docs' },
          { field: 'selfie_url', bucket: 'verification-docs' },
          { field: 'evidence_urls', bucket: 'lupon_docs', isArray: true }
        ];

        for (const img of imageFields) {
          if (data[img.field]) {
             if (img.isArray && Array.isArray(data[img.field])) {
                const newUrls = [];
                for (const uri of data[img.field]) {
                  if (uri.startsWith('file://')) {
                    const url = await StorageService.uploadImage(uri, img.bucket, data.residentid || data.complainant_id || 'ANON', img.field);
                    if (url) newUrls.push(url);
                    else newUrls.push(uri); // fallback
                  } else newUrls.push(uri);
                }
                data[img.field] = newUrls;
             } else if (typeof data[img.field] === 'string' && data[img.field].startsWith('file://')) {
               const url = await StorageService.uploadImage(data[img.field], img.bucket, data.residentid || data.complainant_id || 'ANON', img.field);
               if (url) data[img.field] = url;
             }
          }
        }

        // 2. Insert into DB
        if (data.id || item.conflictColumns) {
          const { error: upsertError } = await supabase
            .from(item.table)
            .upsert(data, { onConflict: item.conflictColumns });
          error = upsertError;
        } else {
          const { error: insertError } = await supabase
            .from(item.table)
            .insert(data);
          error = insertError;
        }
        
        if (!error) {
          successfulIds.push(item.queuedAt); 
        } else {
          console.error(`[OfflineSync] Sync failed for '${item.table}':`, error.message);
        }
      } catch (e) {
        console.error(`[OfflineSync] Sync exception for '${item.table}':`, e);
      }
    }

    // Update queue with only items that failed
    const remainingQueue = queue.filter(item => !successfulIds.includes(item.queuedAt));
    await AsyncStorage.setItem(SYNC_QUEUE_KEY, JSON.stringify(remainingQueue));

    console.log(`[OfflineSync] Sync complete. ${successfulIds.length} synced, ${remainingQueue.length} remaining.`);
    return { 
      success: remainingQueue.length === 0, 
      count: successfulIds.length,
      remaining: remainingQueue.length
    };
  },

  /**
   * Clear all items from the sync queue
   */
  async clearQueue() {
    try {
      await AsyncStorage.removeItem(SYNC_QUEUE_KEY);
      console.log("[OfflineSync] Local queue cleared.");
      return true;
    } catch (e) {
      return false;
    }
  },

  /**
   * NUCLEAR RESET: Clear ALL app-related data from local storage
   */
  async resetAllLocalData() {
    try {
      const keys = await AsyncStorage.getAllKeys();
      // Filter for app-specific keys if needed, or just clear all for a full reset
      // For this project, we'll clear everything to ensure a fresh start
      await AsyncStorage.clear();
      console.log("[OfflineSync] NUCLEAR RESET: All local data cleared.");
      return true;
    } catch (e) {
      console.error("[OfflineSync] Error during nuclear reset:", e);
      return false;
    }
  }
};
