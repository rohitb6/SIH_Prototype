import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

// Register service worker for offline functionality
if ('serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    try {
      const registration = await navigator.serviceWorker.register('/sw.js');
      console.log('Service Worker registered successfully:', registration);
      
      // Handle service worker updates
      registration.addEventListener('updatefound', () => {
        const newWorker = registration.installing;
        if (newWorker) {
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              // New service worker is available
              console.log('New service worker available. Refresh page to update.');
            }
          });
        }
      });
      
    } catch (error) {
      console.error('Service Worker registration failed:', error);
    }
  });

  // Listen for messages from service worker
  navigator.serviceWorker.addEventListener('message', (event) => {
    const { type, data } = event.data;
    
    switch (type) {
      case 'BACKGROUND_SYNC':
        console.log('Background sync completed:', data);
        // Dispatch custom event for components to listen to
        window.dispatchEvent(new CustomEvent('sw-sync-complete', { detail: data }));
        break;
      case 'OFFLINE_READY':
        console.log('App is ready to work offline');
        break;
      default:
        console.log('Service worker message:', event.data);
    }
  });
}

createRoot(document.getElementById("root")!).render(<App />);
