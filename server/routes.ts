import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated, requireRoles } from "./passwordAuth";
import {
  insertHerbSpeciesSchema,
  insertCollectionEventSchema,
  insertProcessingEventSchema,
  insertLabTestEventSchema,
  insertManufacturingEventSchema,
  insertQrCodeSchema,
  insertConsumerScanSchema,
} from "@shared/schema";
import { z } from "zod";
import { createBlockchainRecord, generateQrCode, validateGeofence } from "./lib/blockchain";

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
      const eventData = insertCollectionEventSchema.parse(req.body);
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
      await storage.createCollectionEvent({
        ...collectionEvent,
        blockchainHash,
      });

      res.json({ ...collectionEvent, blockchainHash });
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
