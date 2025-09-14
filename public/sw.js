// Service Worker for AyuTrace Offline Functionality
// Version 1.0.0

const CACHE_NAME = 'ayutrace-v1';
const OFFLINE_CACHE = 'ayutrace-offline-v1';
const STATIC_CACHE = 'ayutrace-static-v1';

// Resources to cache for offline functionality (Vite paths)
const STATIC_RESOURCES = [
  '/',
  '/manifest.json'
  // Note: Vite generates dynamic asset names, so we cache them during runtime
];

// API endpoints that support offline fallback
const CACHEABLE_APIS = [
  '/api/species',
  '/api/auth/user',
  '/api/notifications',
  '/api/dashboard/stats'
];

// Install event - cache static resources
self.addEventListener('install', (event) => {
  console.log('[SW] Installing service worker...');
  
  event.waitUntil(
    Promise.all([
      // Cache static resources (only those that exist)
      caches.open(STATIC_CACHE).then(async (cache) => {
        console.log('[SW] Caching static resources');
        try {
          // Only cache resources that actually exist
          for (const url of STATIC_RESOURCES) {
            try {
              await cache.add(url);
              console.log('[SW] Cached:', url);
            } catch (error) {
              console.log('[SW] Failed to cache (ignoring):', url, error.message);
            }
          }
        } catch (error) {
          console.log('[SW] Static resource caching completed with some errors:', error.message);
        }
      }),
      
      // Skip waiting to activate immediately
      self.skipWaiting()
    ])
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('[SW] Activating service worker...');
  
  event.waitUntil(
    Promise.all([
      // Clean up old caches
      caches.keys().then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheName !== CACHE_NAME && 
                cacheName !== OFFLINE_CACHE && 
                cacheName !== STATIC_CACHE) {
              console.log('[SW] Deleting old cache:', cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      }),
      
      // Claim all clients
      self.clients.claim()
    ])
  );
});

// Fetch event - handle network requests with offline support
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests and chrome-extension requests
  if (request.method !== 'GET' || url.protocol === 'chrome-extension:') {
    return;
  }

  // Handle API requests
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(handleApiRequest(request));
    return;
  }

  // Handle static resources (Vite uses different paths)
  if (url.pathname.startsWith('/assets/') || 
      url.pathname.startsWith('/uploads/') ||
      url.pathname === '/' ||
      url.pathname === '/manifest.json' ||
      url.pathname.endsWith('.html') ||
      url.pathname.endsWith('.js') ||
      url.pathname.endsWith('.css') ||
      url.pathname.endsWith('.ico') ||
      url.pathname.endsWith('.png') ||
      url.pathname.endsWith('.jpg') ||
      url.pathname.endsWith('.jpeg') ||
      url.pathname.endsWith('.svg')) {
    event.respondWith(handleStaticRequest(request));
    return;
  }

  // Handle navigation requests (SPA routing)
  if (request.mode === 'navigate') {
    event.respondWith(handleNavigationRequest(request));
    return;
  }
});

// Handle API requests with network-first, cache fallback strategy
async function handleApiRequest(request) {
  const url = new URL(request.url);
  
  try {
    // Try network first
    const networkResponse = await fetch(request);
    
    // Cache successful GET responses for cacheable endpoints
    if (networkResponse.ok && CACHEABLE_APIS.some(api => url.pathname.startsWith(api))) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
  } catch (error) {
    console.log('[SW] Network failed for API request, trying cache:', url.pathname);
    
    // Try cache as fallback
    const cachedResponse = await caches.match(request);
    
    if (cachedResponse) {
      console.log('[SW] Serving from cache:', url.pathname);
      return cachedResponse;
    }
    
    // Return offline response for critical endpoints
    if (url.pathname === '/api/species') {
      return new Response(JSON.stringify([]), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    if (url.pathname === '/api/auth/user') {
      return new Response(JSON.stringify(null), {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Re-throw error for other endpoints
    throw error;
  }
}

// Handle static resources with cache-first strategy
async function handleStaticRequest(request) {
  try {
    // Try cache first
    const cachedResponse = await caches.match(request);
    
    if (cachedResponse) {
      return cachedResponse;
    }
    
    // Try network
    const networkResponse = await fetch(request);
    
    // Cache successful responses
    if (networkResponse.ok) {
      const cache = await caches.open(STATIC_CACHE);
      cache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
  } catch (error) {
    console.log('[SW] Failed to load static resource:', request.url);
    
    // For images, return a placeholder or fail gracefully
    if (request.url.match(/\.(jpg|jpeg|png|gif|webp|svg)$/i)) {
      return new Response('', { status: 404 });
    }
    
    throw error;
  }
}

// Handle navigation requests (SPA routing)
async function handleNavigationRequest(request) {
  try {
    // Try network first
    const networkResponse = await fetch(request);
    return networkResponse;
  } catch (error) {
    // Fallback to cached index.html for SPA routing
    const cache = await caches.open(STATIC_CACHE);
    const cachedIndex = await cache.match('/index.html') || await cache.match('/');
    
    if (cachedIndex) {
      return cachedIndex;
    }
    
    // Last resort: return basic offline page
    return new Response(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>AyuTrace - Offline</title>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <style>
            body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
            .offline-message { max-width: 400px; margin: 0 auto; }
            .icon { font-size: 48px; margin-bottom: 20px; }
          </style>
        </head>
        <body>
          <div class="offline-message">
            <div class="icon">🌿</div>
            <h1>AyuTrace</h1>
            <h2>You're offline</h2>
            <p>Please check your internet connection and try again.</p>
            <button onclick="location.reload()">Retry</button>
          </div>
        </body>
      </html>
    `, {
      headers: { 'Content-Type': 'text/html' }
    });
  }
}

// Background sync for offline data submission
self.addEventListener('sync', (event) => {
  console.log('[SW] Background sync triggered:', event.tag);
  
  if (event.tag === 'collection-sync') {
    event.waitUntil(syncCollectionData());
  }
  
  if (event.tag === 'photo-sync') {
    event.waitUntil(syncPhotoData());
  }
});

// Sync collection data when online
async function syncCollectionData() {
  try {
    console.log('[SW] Starting collection data sync...');
    
    // Get offline storage
    const db = await openOfflineDB();
    const transaction = db.transaction(['collections'], 'readonly');
    const store = transaction.objectStore('collections');
    const pendingCollections = await getAll(store);
    
    console.log('[SW] Found', pendingCollections.length, 'pending collections');
    
    for (const collection of pendingCollections) {
      try {
        // Attempt to sync collection
        const response = await fetch('/api/collection', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(collection.data),
          credentials: 'include'
        });
        
        if (response.ok) {
          // Successfully synced, remove from offline storage
          await removeFromOfflineDB('collections', collection.id);
          console.log('[SW] Successfully synced collection:', collection.id);
          
          // Notify all clients about successful sync
          await notifyClients({
            type: 'COLLECTION_SYNCED',
            payload: { 
              id: collection.id, 
              batchId: collection.data.batchId || 'Unknown',
              timestamp: new Date().toISOString()
            }
          });
        } else {
          console.log('[SW] Failed to sync collection:', collection.id, response.status);
        }
      } catch (error) {
        console.log('[SW] Error syncing collection:', collection.id, error);
      }
    }
  } catch (error) {
    console.error('[SW] Background sync failed:', error);
  }
}

// Sync photo data when online
async function syncPhotoData() {
  try {
    console.log('[SW] Starting photo data sync...');
    
    // Get offline storage
    const db = await openOfflineDB();
    const transaction = db.transaction(['photos'], 'readonly');
    const store = transaction.objectStore('photos');
    const pendingPhotos = await getAll(store);
    
    console.log('[SW] Found', pendingPhotos.length, 'pending photos');
    
    for (const photoData of pendingPhotos) {
      try {
        // Create FormData for photo upload
        const formData = new FormData();
        formData.append('photos', photoData.blob, photoData.filename);
        
        const response = await fetch('/api/upload/photos', {
          method: 'POST',
          body: formData,
          credentials: 'include'
        });
        
        if (response.ok) {
          // Successfully synced, remove from offline storage
          await removeFromOfflineDB('photos', photoData.id);
          console.log('[SW] Successfully synced photo:', photoData.id);
        } else {
          console.log('[SW] Failed to sync photo:', photoData.id, response.status);
        }
      } catch (error) {
        console.log('[SW] Error syncing photo:', photoData.id, error);
      }
    }
  } catch (error) {
    console.error('[SW] Photo sync failed:', error);
  }
}

// IndexedDB utilities for offline storage
function openOfflineDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('AyuTraceOffline', 1);
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      
      // Create collections store
      if (!db.objectStoreNames.contains('collections')) {
        const collectionsStore = db.createObjectStore('collections', { keyPath: 'id' });
        collectionsStore.createIndex('timestamp', 'timestamp', { unique: false });
      }
      
      // Create photos store
      if (!db.objectStoreNames.contains('photos')) {
        const photosStore = db.createObjectStore('photos', { keyPath: 'id' });
        photosStore.createIndex('timestamp', 'timestamp', { unique: false });
      }
      
      // Create sync_queue store
      if (!db.objectStoreNames.contains('sync_queue')) {
        const syncStore = db.createObjectStore('sync_queue', { keyPath: 'id' });
        syncStore.createIndex('priority', 'priority', { unique: false });
        syncStore.createIndex('timestamp', 'timestamp', { unique: false });
      }
    };
  });
}

function getAll(store) {
  return new Promise((resolve, reject) => {
    const request = store.getAll();
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
}

async function removeFromOfflineDB(storeName, id) {
  const db = await openOfflineDB();
  const transaction = db.transaction([storeName], 'readwrite');
  const store = transaction.objectStore(storeName);
  await store.delete(id);
}

// Notify all clients about sync events
async function notifyClients(message) {
  const clients = await self.clients.matchAll();
  clients.forEach(client => {
    client.postMessage(message);
  });
}

// Message handling from clients
self.addEventListener('message', (event) => {
  console.log('[SW] Received message:', event.data);
  
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  
  if (event.data && event.data.type === 'GET_CACHE_STATUS') {
    caches.keys().then(cacheNames => {
      event.ports[0].postMessage({
        type: 'CACHE_STATUS',
        caches: cacheNames,
        static_cached: cacheNames.includes(STATIC_CACHE),
        api_cached: cacheNames.includes(CACHE_NAME)
      });
    });
  }
});

console.log('[SW] Service worker script loaded');