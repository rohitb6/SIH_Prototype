// Offline Storage Utilities for AyuTrace
// IndexedDB wrapper for persistent offline data storage

import { z } from "zod";
import { frontendCollectionEventSchema } from "@shared/schema";

// Database configuration
const DB_NAME = 'AyuTraceOffline';
const DB_VERSION = 1;

// Store names
export const STORES = {
  COLLECTIONS: 'collections',
  PHOTOS: 'photos', 
  SYNC_QUEUE: 'sync_queue',
  SPECIES: 'species',
  USER_DATA: 'user_data'
} as const;

// Types for offline data
export interface OfflineCollection {
  id: string;
  data: z.infer<typeof frontendCollectionEventSchema> & { photos: string[] };
  timestamp: number;
  status: 'pending' | 'syncing' | 'failed';
  retryCount: number;
  lastAttempt?: number;
  error?: string;
}

export interface OfflinePhoto {
  id: string;
  blob: Blob;
  filename: string;
  timestamp: number;
  collectionId?: string;
  uploaded: boolean;
  uploadUrl?: string;
}

export interface SyncQueueItem {
  id: string;
  type: 'collection' | 'photo' | 'notification';
  data: any;
  priority: number; // 1-5, 1 being highest
  timestamp: number;
  retryCount: number;
  lastAttempt?: number;
  maxRetries: number;
  error?: string;
}

export interface OfflineSpecies {
  id: string;
  scientificName: string;
  commonName: string;
  ayurvedicName?: string;
  description?: string;
  cachedAt: number;
}

export interface UserDataCache {
  id: string;
  username: string;
  role: string;
  firstName: string;
  lastName: string;
  cachedAt: number;
}

// IndexedDB wrapper class
class OfflineDB {
  private db: IDBDatabase | null = null;
  private initPromise: Promise<void> | null = null;

  constructor() {
    this.initPromise = this.init();
  }

  private async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => {
        console.error('[OfflineDB] Failed to open database:', request.error);
        reject(request.error);
      };

      request.onsuccess = () => {
        this.db = request.result;
        console.log('[OfflineDB] Database opened successfully');
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        console.log('[OfflineDB] Upgrading database...');

        // Collections store
        if (!db.objectStoreNames.contains(STORES.COLLECTIONS)) {
          const collectionsStore = db.createObjectStore(STORES.COLLECTIONS, { keyPath: 'id' });
          collectionsStore.createIndex('timestamp', 'timestamp', { unique: false });
          collectionsStore.createIndex('status', 'status', { unique: false });
        }

        // Photos store
        if (!db.objectStoreNames.contains(STORES.PHOTOS)) {
          const photosStore = db.createObjectStore(STORES.PHOTOS, { keyPath: 'id' });
          photosStore.createIndex('timestamp', 'timestamp', { unique: false });
          photosStore.createIndex('collectionId', 'collectionId', { unique: false });
          photosStore.createIndex('uploaded', 'uploaded', { unique: false });
        }

        // Sync queue store
        if (!db.objectStoreNames.contains(STORES.SYNC_QUEUE)) {
          const syncStore = db.createObjectStore(STORES.SYNC_QUEUE, { keyPath: 'id' });
          syncStore.createIndex('priority', 'priority', { unique: false });
          syncStore.createIndex('timestamp', 'timestamp', { unique: false });
          syncStore.createIndex('type', 'type', { unique: false });
          syncStore.createIndex('retryCount', 'retryCount', { unique: false });
        }

        // Species cache store
        if (!db.objectStoreNames.contains(STORES.SPECIES)) {
          const speciesStore = db.createObjectStore(STORES.SPECIES, { keyPath: 'id' });
          speciesStore.createIndex('cachedAt', 'cachedAt', { unique: false });
        }

        // User data cache store
        if (!db.objectStoreNames.contains(STORES.USER_DATA)) {
          const userStore = db.createObjectStore(STORES.USER_DATA, { keyPath: 'id' });
          userStore.createIndex('cachedAt', 'cachedAt', { unique: false });
        }
      };
    });
  }

  private async ensureInit(): Promise<void> {
    if (this.initPromise) {
      await this.initPromise;
    }
    if (!this.db) {
      throw new Error('Database not initialized');
    }
  }

  // Generic database operations
  private async performTransaction<T>(
    storeName: string,
    mode: IDBTransactionMode,
    operation: (store: IDBObjectStore) => IDBRequest<T>
  ): Promise<T> {
    await this.ensureInit();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([storeName], mode);
      const store = transaction.objectStore(storeName);
      const request = operation(store);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
    });
  }

  private async getAll<T>(storeName: string): Promise<T[]> {
    return this.performTransaction(storeName, 'readonly', (store) => store.getAll());
  }

  private async get<T>(storeName: string, key: string): Promise<T | undefined> {
    return this.performTransaction(storeName, 'readonly', (store) => store.get(key));
  }

  private async put<T>(storeName: string, data: T): Promise<void> {
    await this.performTransaction(storeName, 'readwrite', (store) => store.put(data));
  }

  private async delete(storeName: string, key: string): Promise<void> {
    await this.performTransaction(storeName, 'readwrite', (store) => store.delete(key));
  }

  // Collection operations
  async saveCollectionDraft(data: z.infer<typeof frontendCollectionEventSchema> & { photos: string[] }): Promise<string> {
    const id = `offline_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    const collection: OfflineCollection = {
      id,
      data,
      timestamp: Date.now(),
      status: 'pending',
      retryCount: 0
    };

    await this.put(STORES.COLLECTIONS, collection);
    console.log('[OfflineDB] Saved collection draft:', id);
    return id;
  }

  async getCollectionDrafts(): Promise<OfflineCollection[]> {
    return this.getAll<OfflineCollection>(STORES.COLLECTIONS);
  }

  async getCollectionDraft(id: string): Promise<OfflineCollection | undefined> {
    return this.get<OfflineCollection>(STORES.COLLECTIONS, id);
  }

  async updateCollectionStatus(id: string, status: OfflineCollection['status'], error?: string): Promise<void> {
    const collection = await this.getCollectionDraft(id);
    if (collection) {
      collection.status = status;
      collection.lastAttempt = Date.now();
      if (status === 'failed') {
        collection.retryCount += 1;
        collection.error = error;
      }
      await this.put(STORES.COLLECTIONS, collection);
    }
  }

  async deleteCollectionDraft(id: string): Promise<void> {
    await this.delete(STORES.COLLECTIONS, id);
    console.log('[OfflineDB] Deleted collection draft:', id);
  }

  async getPendingCollections(): Promise<OfflineCollection[]> {
    const collections = await this.getCollectionDrafts();
    return collections.filter(c => c.status === 'pending' || c.status === 'failed');
  }

  // Photo operations
  async savePhoto(blob: Blob, filename: string, collectionId?: string): Promise<string> {
    const id = `photo_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    const photo: OfflinePhoto = {
      id,
      blob,
      filename,
      timestamp: Date.now(),
      collectionId,
      uploaded: false
    };

    await this.put(STORES.PHOTOS, photo);
    console.log('[OfflineDB] Saved photo:', id);
    return id;
  }

  async getPhotos(): Promise<OfflinePhoto[]> {
    return this.getAll<OfflinePhoto>(STORES.PHOTOS);
  }

  async getPhoto(id: string): Promise<OfflinePhoto | undefined> {
    return this.get<OfflinePhoto>(STORES.PHOTOS, id);
  }

  async markPhotoUploaded(id: string, uploadUrl: string): Promise<void> {
    const photo = await this.getPhoto(id);
    if (photo) {
      photo.uploaded = true;
      photo.uploadUrl = uploadUrl;
      await this.put(STORES.PHOTOS, photo);
    }
  }

  async deletePhoto(id: string): Promise<void> {
    await this.delete(STORES.PHOTOS, id);
    console.log('[OfflineDB] Deleted photo:', id);
  }

  async getPendingPhotos(): Promise<OfflinePhoto[]> {
    const photos = await this.getPhotos();
    return photos.filter(p => !p.uploaded);
  }

  // Sync queue operations
  async addToSyncQueue(item: Omit<SyncQueueItem, 'id' | 'timestamp' | 'retryCount'>): Promise<string> {
    const id = `sync_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    const queueItem: SyncQueueItem = {
      ...item,
      id,
      timestamp: Date.now(),
      retryCount: 0
    };

    await this.put(STORES.SYNC_QUEUE, queueItem);
    console.log('[OfflineDB] Added to sync queue:', id);
    return id;
  }

  async getSyncQueue(): Promise<SyncQueueItem[]> {
    const items = await this.getAll<SyncQueueItem>(STORES.SYNC_QUEUE);
    return items.sort((a, b) => a.priority - b.priority || a.timestamp - b.timestamp);
  }

  async updateSyncItem(id: string, updates: Partial<SyncQueueItem>): Promise<void> {
    const item = await this.get<SyncQueueItem>(STORES.SYNC_QUEUE, id);
    if (item) {
      Object.assign(item, updates);
      await this.put(STORES.SYNC_QUEUE, item);
    }
  }

  async removeSyncItem(id: string): Promise<void> {
    await this.delete(STORES.SYNC_QUEUE, id);
    console.log('[OfflineDB] Removed from sync queue:', id);
  }

  // Species cache operations
  async cacheSpecies(species: any[]): Promise<void> {
    const timestamp = Date.now();
    for (const s of species) {
      const cached: OfflineSpecies = {
        id: s.id,
        scientificName: s.scientificName,
        commonName: s.commonName,
        ayurvedicName: s.ayurvedicName,
        description: s.description,
        cachedAt: timestamp
      };
      await this.put(STORES.SPECIES, cached);
    }
    console.log('[OfflineDB] Cached', species.length, 'species');
  }

  async getCachedSpecies(): Promise<OfflineSpecies[]> {
    return this.getAll<OfflineSpecies>(STORES.SPECIES);
  }

  async isCacheValid(maxAge: number = 24 * 60 * 60 * 1000): Promise<boolean> {
    const species = await this.getCachedSpecies();
    if (species.length === 0) return false;
    
    const oldestCache = Math.min(...species.map(s => s.cachedAt));
    return Date.now() - oldestCache < maxAge;
  }

  // User data cache operations
  async cacheUserData(user: any): Promise<void> {
    const cached: UserDataCache = {
      id: user.id,
      username: user.username,
      role: user.role,
      firstName: user.firstName,
      lastName: user.lastName,
      cachedAt: Date.now()
    };
    await this.put(STORES.USER_DATA, cached);
    console.log('[OfflineDB] Cached user data');
  }

  async getCachedUser(): Promise<UserDataCache | undefined> {
    const users = await this.getAll<UserDataCache>(STORES.USER_DATA);
    return users[0]; // Assuming single user
  }

  // Statistics and maintenance
  async getStorageStats(): Promise<{ [key: string]: number }> {
    const stats: { [key: string]: number } = {};
    
    for (const store of Object.values(STORES)) {
      const items = await this.getAll(store);
      stats[store] = items.length;
    }
    
    return stats;
  }

  async clearExpiredData(maxAge: number = 7 * 24 * 60 * 60 * 1000): Promise<void> {
    const cutoff = Date.now() - maxAge;
    
    // Clear old collections
    const collections = await this.getCollectionDrafts();
    for (const collection of collections) {
      if (collection.timestamp < cutoff && collection.status === 'failed' && collection.retryCount > 5) {
        await this.deleteCollectionDraft(collection.id);
      }
    }
    
    // Clear old photos
    const photos = await this.getPhotos();
    for (const photo of photos) {
      if (photo.timestamp < cutoff && photo.uploaded) {
        await this.deletePhoto(photo.id);
      }
    }
    
    console.log('[OfflineDB] Cleared expired data');
  }

  async clearAllData(): Promise<void> {
    await this.ensureInit();
    
    const transaction = this.db!.transaction(Object.values(STORES), 'readwrite');
    
    for (const storeName of Object.values(STORES)) {
      const store = transaction.objectStore(storeName);
      store.clear();
    }
    
    return new Promise((resolve, reject) => {
      transaction.oncomplete = () => {
        console.log('[OfflineDB] Cleared all data');
        resolve();
      };
      transaction.onerror = () => reject(transaction.error);
    });
  }
}

// Export singleton instance
export const offlineDB = new OfflineDB();

// Utility functions
export function generateOfflineId(prefix: string = 'offline'): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substring(7)}`;
}

export function isOnline(): boolean {
  return navigator.onLine;
}

export function setupOnlineListener(callback: (isOnline: boolean) => void): () => void {
  const handleOnline = () => callback(true);
  const handleOffline = () => callback(false);
  
  window.addEventListener('online', handleOnline);
  window.addEventListener('offline', handleOffline);
  
  // Return cleanup function
  return () => {
    window.removeEventListener('online', handleOnline);
    window.removeEventListener('offline', handleOffline);
  };
}

// Photo blob utilities
export async function fileToBlob(file: File): Promise<Blob> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      resolve(new Blob([reader.result as ArrayBuffer], { type: file.type }));
    };
    reader.readAsArrayBuffer(file);
  });
}

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

// Service worker communication
export function registerForBackgroundSync(tag: string): Promise<void> {
  if ('serviceWorker' in navigator && 'sync' in window.ServiceWorkerRegistration.prototype) {
    return navigator.serviceWorker.ready.then(registration => {
      return registration.sync.register(tag);
    });
  }
  return Promise.reject(new Error('Background sync not supported'));
}

// Error handling
export class OfflineError extends Error {
  constructor(message: string, public readonly cause?: Error) {
    super(message);
    this.name = 'OfflineError';
  }
}

// Export for backward compatibility
export default offlineDB;