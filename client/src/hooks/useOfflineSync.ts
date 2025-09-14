// Offline Sync Hook for AyuTrace
// Manages sync operations, queue handling, and online/offline status

import { useState, useEffect, useCallback, useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  offlineDB, 
  isOnline, 
  setupOnlineListener, 
  registerForBackgroundSync,
  type OfflineCollection, 
  type OfflinePhoto,
  type SyncQueueItem 
} from '@/lib/offline';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { isUnauthorizedError } from '@/lib/authUtils';

// Sync status types
export type SyncStatus = 'idle' | 'syncing' | 'completed' | 'error';

export interface SyncProgress {
  total: number;
  completed: number;
  failed: number;
  current?: string; // Current item being synced
}

export interface OfflineSyncState {
  isOnline: boolean;
  syncStatus: SyncStatus;
  syncProgress: SyncProgress;
  pendingCount: number;
  lastSyncTime?: Date;
  hasError: boolean;
  errorMessage?: string;
}

// Sync statistics
export interface SyncStats {
  totalCollections: number;
  totalPhotos: number;
  pendingCollections: number;
  pendingPhotos: number;
  queueSize: number;
  lastSync?: Date;
  storageUsed: Record<string, number>;
}

// Hook configuration
interface UseOfflineSyncOptions {
  autoSync?: boolean; // Auto-sync when online
  syncInterval?: number; // Auto-sync interval in ms (default: 30s)
  retryDelay?: number; // Retry delay in ms (default: 5s)
  maxRetries?: number; // Max retry attempts (default: 3)
  enableNotifications?: boolean; // Show toast notifications
}

export function useOfflineSync(options: UseOfflineSyncOptions = {}) {
  const {
    autoSync = true,
    syncInterval = 30000,
    retryDelay = 5000,
    maxRetries = 3,
    enableNotifications = true
  } = options;

  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // State management
  const [state, setState] = useState<OfflineSyncState>({
    isOnline: isOnline(),
    syncStatus: 'idle',
    syncProgress: { total: 0, completed: 0, failed: 0 },
    pendingCount: 0,
    hasError: false
  });

  // Refs for timers and cleanup
  const syncTimerRef = useRef<NodeJS.Timeout>();
  const retryTimerRef = useRef<NodeJS.Timeout>();
  const isSyncingRef = useRef(false);

  // Update online/offline status
  const updateOnlineStatus = useCallback((online: boolean) => {
    setState(prev => ({ ...prev, isOnline: online }));
    
    if (online && autoSync && !isSyncingRef.current) {
      // Trigger sync when coming back online
      setTimeout(() => syncData(), 1000);
    }
    
    if (enableNotifications) {
      toast({
        title: online ? "Back Online" : "Working Offline",
        description: online 
          ? "Connection restored. Syncing pending data..." 
          : "Data will be saved locally and synced when connection returns.",
        variant: online ? "default" : "secondary"
      });
    }
  }, [autoSync, enableNotifications, toast]);

  // Update pending count
  const updatePendingCount = useCallback(async () => {
    try {
      const [collections, photos, queue] = await Promise.all([
        offlineDB.getPendingCollections(),
        offlineDB.getPendingPhotos(),
        offlineDB.getSyncQueue()
      ]);
      
      const total = collections.length + photos.length + queue.length;
      setState(prev => ({ ...prev, pendingCount: total }));
    } catch (error) {
      console.error('[OfflineSync] Failed to update pending count:', error);
    }
  }, []);

  // Sync collection data
  const syncCollections = useCallback(async (collections: OfflineCollection[]): Promise<void> => {
    for (const collection of collections) {
      if (!isSyncingRef.current) break; // Stop if sync was cancelled
      
      setState(prev => ({
        ...prev,
        syncProgress: { ...prev.syncProgress, current: `Collection ${collection.data.speciesId}` }
      }));

      try {
        await offlineDB.updateCollectionStatus(collection.id, 'syncing');
        
        const response = await apiRequest('POST', '/api/collection', collection.data);
        const result = await response.json();
        
        // Successfully synced
        await offlineDB.deleteCollectionDraft(collection.id);
        setState(prev => ({
          ...prev,
          syncProgress: { ...prev.syncProgress, completed: prev.syncProgress.completed + 1 }
        }));
        
        if (enableNotifications) {
          toast({
            title: "Collection Synced",
            description: `Collection ${result.batchId} has been recorded to the blockchain.`,
          });
        }
        
        // Invalidate relevant queries
        queryClient.invalidateQueries({ queryKey: ['/api/collection'] });
        queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
        
      } catch (error) {
        console.error('[OfflineSync] Failed to sync collection:', collection.id, error);
        
        if (isUnauthorizedError(error)) {
          // Stop syncing on auth error
          throw error;
        }
        
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        await offlineDB.updateCollectionStatus(collection.id, 'failed', errorMessage);
        setState(prev => ({
          ...prev,
          syncProgress: { ...prev.syncProgress, failed: prev.syncProgress.failed + 1 }
        }));
      }
    }
  }, [queryClient, enableNotifications, toast]);

  // Sync photo data
  const syncPhotos = useCallback(async (photos: OfflinePhoto[]): Promise<void> => {
    for (const photo of photos) {
      if (!isSyncingRef.current) break;
      
      setState(prev => ({
        ...prev,
        syncProgress: { ...prev.syncProgress, current: `Photo ${photo.filename}` }
      }));

      try {
        const formData = new FormData();
        formData.append('photos', photo.blob, photo.filename);
        
        const response = await fetch('/api/upload/photos', {
          method: 'POST',
          body: formData,
          credentials: 'include'
        });
        
        if (response.ok) {
          const result = await response.json();
          const uploadUrl = result.photos[0];
          
          await offlineDB.markPhotoUploaded(photo.id, uploadUrl);
          setState(prev => ({
            ...prev,
            syncProgress: { ...prev.syncProgress, completed: prev.syncProgress.completed + 1 }
          }));
        } else {
          throw new Error(`Upload failed: ${response.status}`);
        }
        
      } catch (error) {
        console.error('[OfflineSync] Failed to sync photo:', photo.id, error);
        setState(prev => ({
          ...prev,
          syncProgress: { ...prev.syncProgress, failed: prev.syncProgress.failed + 1 }
        }));
      }
    }
  }, []);

  // Main sync function
  const syncData = useCallback(async (): Promise<void> => {
    if (!state.isOnline || isSyncingRef.current) {
      return;
    }

    isSyncingRef.current = true;
    setState(prev => ({ 
      ...prev, 
      syncStatus: 'syncing', 
      hasError: false,
      errorMessage: undefined 
    }));

    try {
      // Get pending data
      const [pendingCollections, pendingPhotos] = await Promise.all([
        offlineDB.getPendingCollections(),
        offlineDB.getPendingPhotos()
      ]);

      const total = pendingCollections.length + pendingPhotos.length;
      
      if (total === 0) {
        setState(prev => ({ 
          ...prev, 
          syncStatus: 'completed',
          lastSyncTime: new Date()
        }));
        isSyncingRef.current = false;
        return;
      }

      // Initialize progress
      setState(prev => ({
        ...prev,
        syncProgress: { total, completed: 0, failed: 0 }
      }));

      // Sync photos first (they might be needed for collections)
      if (pendingPhotos.length > 0) {
        await syncPhotos(pendingPhotos);
      }

      // Then sync collections
      if (pendingCollections.length > 0) {
        await syncCollections(pendingCollections);
      }

      // Register background sync for future offline submissions
      try {
        await registerForBackgroundSync('collection-sync');
        await registerForBackgroundSync('photo-sync');
      } catch (error) {
        console.warn('[OfflineSync] Background sync not supported:', error);
      }

      setState(prev => ({ 
        ...prev, 
        syncStatus: 'completed',
        lastSyncTime: new Date(),
        syncProgress: { ...prev.syncProgress, current: undefined }
      }));

      if (enableNotifications && total > 0) {
        const { completed, failed } = state.syncProgress;
        toast({
          title: "Sync Complete",
          description: `${completed} items synced successfully${failed > 0 ? `, ${failed} failed` : ''}.`,
          variant: failed > 0 ? "destructive" : "default"
        });
      }

    } catch (error) {
      console.error('[OfflineSync] Sync failed:', error);
      
      const errorMessage = error instanceof Error ? error.message : 'Sync failed';
      setState(prev => ({ 
        ...prev, 
        syncStatus: 'error',
        hasError: true,
        errorMessage
      }));

      if (isUnauthorizedError(error)) {
        if (enableNotifications) {
          toast({
            title: "Authentication Required",
            description: "Please log in again to sync your data.",
            variant: "destructive"
          });
        }
      } else if (enableNotifications) {
        toast({
          title: "Sync Failed",
          description: errorMessage,
          variant: "destructive"
        });
      }
    } finally {
      isSyncingRef.current = false;
      await updatePendingCount();
    }
  }, [state.isOnline, state.syncProgress, syncCollections, syncPhotos, updatePendingCount, enableNotifications, toast]);

  // Manual sync trigger
  const manualSync = useCallback(async (): Promise<void> => {
    if (!state.isOnline) {
      if (enableNotifications) {
        toast({
          title: "No Connection",
          description: "Cannot sync while offline. Data will sync automatically when connection returns.",
          variant: "destructive"
        });
      }
      return;
    }
    
    await syncData();
  }, [state.isOnline, syncData, enableNotifications, toast]);

  // Retry failed items
  const retrySync = useCallback(async (): Promise<void> => {
    if (retryTimerRef.current) {
      clearTimeout(retryTimerRef.current);
    }
    
    retryTimerRef.current = setTimeout(syncData, retryDelay);
  }, [syncData, retryDelay]);

  // Save collection offline
  const saveCollectionOffline = useCallback(async (data: any): Promise<string> => {
    const id = await offlineDB.saveCollectionDraft(data);
    await updatePendingCount();
    
    if (enableNotifications) {
      toast({
        title: "Saved Offline",
        description: "Collection saved locally. Will sync when connection returns.",
        variant: "secondary"
      });
    }
    
    return id;
  }, [updatePendingCount, enableNotifications, toast]);

  // Get sync statistics
  const getSyncStats = useCallback(async (): Promise<SyncStats> => {
    const [collections, photos, queue, storageStats] = await Promise.all([
      offlineDB.getCollectionDrafts(),
      offlineDB.getPhotos(),
      offlineDB.getSyncQueue(),
      offlineDB.getStorageStats()
    ]);

    return {
      totalCollections: collections.length,
      totalPhotos: photos.length,
      pendingCollections: collections.filter(c => c.status === 'pending' || c.status === 'failed').length,
      pendingPhotos: photos.filter(p => !p.uploaded).length,
      queueSize: queue.length,
      lastSync: state.lastSyncTime,
      storageUsed: storageStats
    };
  }, [state.lastSyncTime]);

  // Clear sync data
  const clearSyncData = useCallback(async (): Promise<void> => {
    await offlineDB.clearAllData();
    await updatePendingCount();
    
    if (enableNotifications) {
      toast({
        title: "Data Cleared",
        description: "All offline data has been cleared.",
      });
    }
  }, [updatePendingCount, enableNotifications, toast]);

  // Setup effects
  useEffect(() => {
    // Setup online/offline listeners
    const cleanup = setupOnlineListener(updateOnlineStatus);
    
    // Initial pending count update
    updatePendingCount();
    
    // Setup periodic sync if enabled
    if (autoSync && syncInterval > 0) {
      syncTimerRef.current = setInterval(() => {
        if (state.isOnline && !isSyncingRef.current) {
          syncData();
        }
      }, syncInterval);
    }
    
    // Cleanup on unmount
    return () => {
      cleanup();
      if (syncTimerRef.current) clearInterval(syncTimerRef.current);
      if (retryTimerRef.current) clearTimeout(retryTimerRef.current);
      isSyncingRef.current = false;
    };
  }, [updateOnlineStatus, updatePendingCount, autoSync, syncInterval, syncData, state.isOnline]);

  // Service worker message handling
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      const handleMessage = (event: MessageEvent) => {
        if (event.data?.type === 'COLLECTION_SYNCED') {
          // Collection was synced by service worker
          updatePendingCount();
          
          if (enableNotifications) {
            toast({
              title: "Background Sync",
              description: `Collection ${event.data.payload.batchId} synced in background.`,
            });
          }
        }
      };
      
      navigator.serviceWorker.addEventListener('message', handleMessage);
      
      return () => {
        navigator.serviceWorker.removeEventListener('message', handleMessage);
      };
    }
  }, [updatePendingCount, enableNotifications, toast]);

  return {
    // State
    ...state,
    
    // Actions
    syncData,
    manualSync,
    retrySync,
    saveCollectionOffline,
    
    // Utilities
    getSyncStats,
    clearSyncData,
    updatePendingCount,
    
    // Status helpers
    isSyncing: state.syncStatus === 'syncing',
    canSync: state.isOnline && !isSyncingRef.current,
    hasPendingData: state.pendingCount > 0
  };
}

// Additional utility hooks
export function useOnlineStatus() {
  const [online, setOnline] = useState(isOnline());
  
  useEffect(() => {
    const cleanup = setupOnlineListener(setOnline);
    return cleanup;
  }, []);
  
  return online;
}

export function usePendingCount() {
  const [count, setCount] = useState(0);
  
  const updateCount = useCallback(async () => {
    try {
      const [collections, photos, queue] = await Promise.all([
        offlineDB.getPendingCollections(),
        offlineDB.getPendingPhotos(),
        offlineDB.getSyncQueue()
      ]);
      setCount(collections.length + photos.length + queue.length);
    } catch (error) {
      console.error('Failed to get pending count:', error);
    }
  }, []);
  
  useEffect(() => {
    updateCount();
    const interval = setInterval(updateCount, 10000); // Update every 10s
    return () => clearInterval(interval);
  }, [updateCount]);
  
  return { count, updateCount };
}