import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated, requireRoles } from "./passwordAuth";
import {
  insertHerbSpeciesSchema,
  insertCollectionEventSchema,
  frontendCollectionEventSchema,
  insertProcessingEventSchema,
  insertLabTestEventSchema,
  insertManufacturingEventSchema,
  insertQrCodeSchema,
  insertConsumerScanSchema,
  insertNotificationSchema,
} from "@shared/schema";
import { z } from "zod";
import { createBlockchainRecord, generateQrCode, validateGeofence } from "./lib/blockchain";
import multer from "multer";
import path from "path";
import fs from "fs";

// Configure multer for photo uploads
const photoStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadPath = path.join(process.cwd(), 'public', 'uploads', 'collections');
    // Ensure directory exists
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    // Generate unique filename with timestamp and random string
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    // Use .jpg for compressed JPEG files, otherwise use original extension
    const ext = file.mimetype === 'image/jpeg' ? '.jpg' : path.extname(file.originalname);
    cb(null, `collection-${uniqueSuffix}${ext}`);
  }
});

const photoUpload = multer({
  storage: photoStorage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
    files: 10 // Max 10 files per upload
  },
  fileFilter: function (req, file, cb) {
    // Accept only image files
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      // With new password auth, user is directly available in req.user
      res.json(req.user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Dashboard stats
  app.get('/api/dashboard/stats', isAuthenticated, async (req, res) => {
    try {
      const stats = await storage.getDashboardStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });

  // Notification routes
  app.get('/api/notifications', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const limit = parseInt(req.query.limit as string) || 20;
      const notifications = await storage.getUserNotifications(userId, limit);
      res.json(notifications);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      res.status(500).json({ message: "Failed to fetch notifications" });
    }
  });

  app.get('/api/notifications/count', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const count = await storage.getUnreadNotificationCount(userId);
      res.json({ count });
    } catch (error) {
      console.error("Error fetching notification count:", error);
      res.status(500).json({ message: "Failed to fetch notification count" });
    }
  });

  app.post('/api/notifications/:id/read', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      await storage.markNotificationAsRead(id, userId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error marking notification as read:", error);
      res.status(500).json({ message: "Failed to mark notification as read" });
    }
  });

  app.post('/api/notifications/read-all', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      await storage.markAllNotificationsAsRead(userId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error marking all notifications as read:", error);
      res.status(500).json({ message: "Failed to mark all notifications as read" });
    }
  });

  // Photo upload route - restricted to collectors only
  app.post('/api/upload/photos', requireRoles(['collector']), photoUpload.array('photos', 10), async (req: any, res) => {
    try {
      if (!req.files || req.files.length === 0) {
        return res.status(400).json({ message: "No photos uploaded" });
      }

      const photoUrls = req.files.map((file: any) => {
        // Return relative URL from public directory
        return `/uploads/collections/${file.filename}`;
      });

      res.json({ 
        message: "Photos uploaded successfully", 
        photos: photoUrls,
        count: photoUrls.length
      });
    } catch (error) {
      console.error("Error uploading photos:", error);
      res.status(500).json({ message: "Failed to upload photos" });
    }
  });

  // Herb species routes
  app.get('/api/species', async (req, res) => {
    try {
      const species = await storage.getAllHerbSpecies();
      res.json(species);
    } catch (error) {
      console.error("Error fetching herb species:", error);
      res.status(500).json({ message: "Failed to fetch herb species" });
    }
  });

  app.post('/api/species', isAuthenticated, async (req: any, res) => {
    try {
      const userData = insertHerbSpeciesSchema.parse(req.body);
      const species = await storage.createHerbSpecies(userData);
      res.json(species);
    } catch (error) {
      console.error("Error creating herb species:", error);
      res.status(500).json({ message: "Failed to create herb species" });
    }
  });

  // Collection events routes
  app.post('/api/collection', requireRoles(['collector']), async (req: any, res) => {
    try {
      const eventData = frontendCollectionEventSchema.parse(req.body);
      const userId = req.user.id;
      
      // Validate geofence
      const isWithinGeofence = validateGeofence(
        parseFloat(eventData.latitude),
        parseFloat(eventData.longitude)
      );
      
      // Generate batch ID
      const batchId = `COL-${Date.now()}-${Math.random().toString(36).substring(7).toUpperCase()}`;
      
      const collectionEvent = await storage.createCollectionEvent({
        ...eventData,
        batchId,
        collectorId: userId,
        isWithinGeofence,
      });

      // Create blockchain record
      const blockchainHash = await createBlockchainRecord({
        eventType: 'collection',
        eventId: collectionEvent.id,
        payload: collectionEvent,
      });

      // Update collection event with blockchain hash
      const updatedCollectionEvent = await storage.updateCollectionEvent(collectionEvent.id, {
        blockchainHash,
      });

      // Create notification for successful collection
      await storage.createNotification({
        userId,
        type: 'collection',
        title: 'Collection Recorded',
        message: `Collection batch ${batchId} has been successfully recorded and added to the blockchain.`,
        data: {
          batchId,
          eventId: collectionEvent.id,
          blockchainHash,
          isWithinGeofence,
        },
      });

      res.json(updatedCollectionEvent);
    } catch (error) {
      console.error("Error creating collection event:", error);
      res.status(500).json({ message: "Failed to create collection event" });
    }
  });

  app.get('/api/collection', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const user = await storage.getUser(userId);
      
      let collections;
      if (user?.role === 'collector') {
        collections = await storage.getCollectionEventsByCollector(userId);
      } else {
        collections = await storage.getRecentCollectionEvents(20);
      }
      
      res.json(collections);
    } catch (error) {
      console.error("Error fetching collection events:", error);
      res.status(500).json({ message: "Failed to fetch collection events" });
    }
  });

  // Processing events routes
  app.get('/api/processing', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const user = await storage.getUser(userId);
      
      let events;
      if (user?.role === 'processor') {
        events = await storage.getProcessingEventsByProcessor(userId);
      } else {
        // For other roles, return empty array for now
        events = [];
      }
      
      res.json(events);
    } catch (error) {
      console.error("Error fetching processing events:", error);
      res.status(500).json({ message: "Failed to fetch processing events" });
    }
  });

  app.post('/api/processing', requireRoles(['processor']), async (req: any, res) => {
    try {
      const eventData = insertProcessingEventSchema.parse(req.body);
      const userId = req.user.id;
      
      const processingEvent = await storage.createProcessingEvent({
        ...eventData,
        processorId: userId,
      });

      // Create blockchain record
      const blockchainHash = await createBlockchainRecord({
        eventType: 'processing',
        eventId: processingEvent.id,
        payload: processingEvent,
      });

      // Create notification for successful processing
      await storage.createNotification({
        userId,
        type: 'processing',
        title: 'Processing Completed',
        message: `Processing event for batch ${eventData.batchId} has been completed and recorded to blockchain.`,
        data: {
          batchId: eventData.batchId,
          eventId: processingEvent.id,
          processType: eventData.processType,
          blockchainHash,
        },
      });

      res.json({ ...processingEvent, blockchainHash });
    } catch (error) {
      console.error("Error creating processing event:", error);
      res.status(500).json({ message: "Failed to create processing event" });
    }
  });

  app.get('/api/processing/:batchId', isAuthenticated, async (req, res) => {
    try {
      const { batchId } = req.params;
      const events = await storage.getProcessingEventsByBatch(batchId);
      res.json(events);
    } catch (error) {
      console.error("Error fetching processing events:", error);
      res.status(500).json({ message: "Failed to fetch processing events" });
    }
  });

  // Lab test events routes
  app.post('/api/lab-tests', requireRoles(['lab_technician']), async (req: any, res) => {
    try {
      const eventData = insertLabTestEventSchema.parse(req.body);
      const userId = req.user.id;
      
      const labTestEvent = await storage.createLabTestEvent({
        ...eventData,
        technicianId: userId,
      });

      // Create blockchain record
      const blockchainHash = await createBlockchainRecord({
        eventType: 'testing',
        eventId: labTestEvent.id,
        payload: labTestEvent,
      });

      // Create notification for lab test completion
      await storage.createNotification({
        userId,
        type: 'testing',
        title: 'Lab Test Completed',
        message: `Lab test for batch ${eventData.batchId} completed with status: ${eventData.complianceStatus}.`,
        data: {
          batchId: eventData.batchId,
          eventId: labTestEvent.id,
          testType: eventData.testType,
          complianceStatus: eventData.complianceStatus,
          blockchainHash,
        },
      });

      res.json({ ...labTestEvent, blockchainHash });
    } catch (error) {
      console.error("Error creating lab test event:", error);
      res.status(500).json({ message: "Failed to create lab test event" });
    }
  });

  app.get('/api/lab-tests/:batchId', isAuthenticated, async (req, res) => {
    try {
      const { batchId } = req.params;
      const events = await storage.getLabTestEventsByBatch(batchId);
      res.json(events);
    } catch (error) {
      console.error("Error fetching lab test events:", error);
      res.status(500).json({ message: "Failed to fetch lab test events" });
    }
  });

  // Manufacturing events routes
  app.post('/api/manufacturing', requireRoles(['manufacturer']), async (req: any, res) => {
    try {
      const eventData = insertManufacturingEventSchema.parse(req.body);
      const userId = req.user.id;
      
      // Generate product batch ID and QR code
      const productBatchId = `PRD-${Date.now()}-${Math.random().toString(36).substring(7).toUpperCase()}`;
      const qrCode = generateQrCode(productBatchId);
      
      const manufacturingEvent = await storage.createManufacturingEvent({
        ...eventData,
        productBatchId,
        qrCode,
        manufacturerId: userId,
      });

      // Create QR code record
      await storage.createQrCode({
        qrCode,
        batchId: eventData.inputBatches?.[0] || '', // Primary input batch
        productBatchId,
        qrType: 'product',
      });

      // Create blockchain record
      const blockchainHash = await createBlockchainRecord({
        eventType: 'manufacturing',
        eventId: manufacturingEvent.id,
        payload: manufacturingEvent,
      });

      // Create notification for successful manufacturing
      await storage.createNotification({
        userId,
        type: 'manufacturing',
        title: 'Product Manufactured',
        message: `Product ${eventData.productName} (${productBatchId}) has been manufactured and QR code generated.`,
        data: {
          productBatchId,
          productName: eventData.productName,
          eventId: manufacturingEvent.id,
          qrCode,
          blockchainHash,
        },
      });

      res.json({ ...manufacturingEvent, blockchainHash });
    } catch (error) {
      console.error("Error creating manufacturing event:", error);
      res.status(500).json({ message: "Failed to create manufacturing event" });
    }
  });

  // QR Code scanning and traceability
  app.get('/api/traceability/:qrCode', async (req, res) => {
    try {
      const { qrCode } = req.params;
      
      // Record consumer scan
      await storage.recordConsumerScan({
        qrCode,
        consumerIp: req.ip,
        userAgent: req.get('User-Agent') || '',
        scanLocation: null, // Can be populated from client if available
      });

      // Increment scan count
      await storage.incrementQrScanCount(qrCode);

      // Get QR code data to find associated batch and notify stakeholders
      const qrData = await storage.getQrCodeData(qrCode);
      if (qrData && qrData.productBatchId) {
        // Find manufacturing event to get manufacturer ID for notification
        const manufacturingEvent = await storage.getManufacturingEventById(qrData.productBatchId);
        if (manufacturingEvent) {
          // Create notification for manufacturer about QR scan
          await storage.createNotification({
            userId: manufacturingEvent.manufacturerId,
            type: 'qr_scan',
            title: 'Product QR Code Scanned',
            message: `Your product QR code has been scanned by a consumer. Total scans: ${qrData.scanCount + 1}`,
            data: {
              qrCode,
              productBatchId: qrData.productBatchId,
              scanCount: qrData.scanCount + 1,
              consumerIp: req.ip,
            },
          });
        }
      }

      // Get complete traceability data
      const traceabilityData = await storage.getTraceabilityData(qrCode);
      
      if (!traceabilityData) {
        return res.status(404).json({ message: "QR code not found" });
      }

      res.json(traceabilityData);
    } catch (error) {
      console.error("Error fetching traceability data:", error);
      res.status(500).json({ message: "Failed to fetch traceability data" });
    }
  });

  // Compliance and analytics routes
  app.get('/api/compliance/metrics', isAuthenticated, async (req, res) => {
    try {
      const metrics = await storage.getComplianceMetrics();
      res.json(metrics);
    } catch (error) {
      console.error("Error fetching compliance metrics:", error);
      res.status(500).json({ message: "Failed to fetch compliance metrics" });
    }
  });

  // GPS validation endpoint
  app.post('/api/validate-location', async (req, res) => {
    try {
      const { latitude, longitude } = req.body;
      const isValid = validateGeofence(latitude, longitude);
      res.json({ isValid, withinGeofence: isValid });
    } catch (error) {
      console.error("Error validating location:", error);
      res.status(500).json({ message: "Failed to validate location" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
