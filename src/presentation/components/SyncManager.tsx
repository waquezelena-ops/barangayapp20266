import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { OfflineSyncService } from '@core/services/OfflineSyncService';
import { toastService } from '@core/services/toastService';

/**
 * SyncManager
 * Background component that automatically flushes the offline queue 
 * when the application is active and connected.
 */
export default function SyncManager() {
  const syncTimer = useRef<NodeJS.Timeout | null>(null);
  const isSyncing = useRef(false);

  useEffect(() => {
    // Initial sync on mount
    triggerSync();

    // Check periodically (every 2 minutes) if there's anything to sync
    syncTimer.current = setInterval(() => {
      triggerSync();
    }, 120000);

    return () => {
      if (syncTimer.current) clearInterval(syncTimer.current);
    };
  }, []);

  const triggerSync = async () => {
    if (isSyncing.current) return;
    
    const queue = await OfflineSyncService.getQueue();
    if (queue.length === 0) return;

    isSyncing.current = true;
    console.log(`[SyncManager] Background trigger: Sweeping ${queue.length} items...`);
    
    try {
      const result = await OfflineSyncService.syncQueue();
      if (result.count > 0) {
        toastService.show({
          type: 'success',
          title: 'Sync Complete',
          message: `Successfully synchronized ${result.count} offline actions.`
        });
      }
    } catch (e) {
      console.error("[SyncManager] Background sync failed:", e);
    } finally {
      isSyncing.current = false;
    }
  };

  // This component doesn't render anything visible
  return null;
}
