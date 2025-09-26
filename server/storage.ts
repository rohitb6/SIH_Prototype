import {
  users,
  herbSpecies,
  collectionEvents,
  processingEvents,
  labTestEvents,
  manufacturingEvents,
  blockchainTransactions,
  qrCodes,
  consumerScans,
  notifications,
  type User,
  type UpsertUser,
  type HerbSpecies,
  type InsertHerbSpecies,
  type CollectionEvent,
  type InsertCollectionEvent,
  type ProcessingEvent,
  type InsertProcessingEvent,
  type LabTestEvent,
  type InsertLabTestEvent,
  type ManufacturingEvent,
  type InsertManufacturingEvent,
  type BlockchainTransaction,
  type InsertBlockchainTransaction,
  type QrCode,
  type InsertQrCode,
  type ConsumerScan,
  type InsertConsumerScan,
  type Notification,
  type InsertNotification,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, gte, lte, like, sql } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: Omit<User, "id" | "createdAt" | "updatedAt">): Promise<User>;

  // Herb species operations
  getAllHerbSpecies(): Promise<HerbSpecies[]>;
  getHerbSpeciesById(id: string): Promise<HerbSpecies | undefined>;
  createHerbSpecies(species: InsertHerbSpecies): Promise<HerbSpecies>;

  // Collection operations
  createCollectionEvent(event: InsertCollectionEvent): Promise<CollectionEvent>;
  updateCollectionEvent(
    id: string,
    updates: Partial<InsertCollectionEvent>
  ): Promise<CollectionEvent>;
  getCollectionEventsByCollector(
    collectorId: string
  ): Promise<CollectionEvent[]>;
  getCollectionEventByBatchId(
    batchId: string
  ): Promise<CollectionEvent | undefined>;
  getRecentCollectionEvents(limit?: number): Promise<CollectionEvent[]>;

  // Processing operations
  createProcessingEvent(event: InsertProcessingEvent): Promise<ProcessingEvent>;
  getProcessingEventsByBatch(batchId: string): Promise<ProcessingEvent[]>;
  getProcessingEventsByProcessor(
    processorId: string
  ): Promise<ProcessingEvent[]>;

  // Lab testing operations
  createLabTestEvent(event: InsertLabTestEvent): Promise<LabTestEvent>;
  getLabTestEventsByBatch(batchId: string): Promise<LabTestEvent[]>;
  getLabTestEventsByTechnician(technicianId: string): Promise<LabTestEvent[]>;

  // Manufacturing operations
  createManufacturingEvent(
    event: InsertManufacturingEvent
  ): Promise<ManufacturingEvent>;
  getManufacturingEventById(
    productBatchId: string
  ): Promise<ManufacturingEvent | undefined>;
  getManufacturingEventsByManufacturer(
    manufacturerId: string
  ): Promise<ManufacturingEvent[]>;

  // Blockchain operations
  createBlockchainTransaction(
    transaction: InsertBlockchainTransaction
  ): Promise<BlockchainTransaction>;
  getBlockchainTransactionByHash(
    hash: string
  ): Promise<BlockchainTransaction | undefined>;
  getLatestBlockchainTransaction(): Promise<BlockchainTransaction | undefined>;

  // QR Code operations
  createQrCode(qrCode: InsertQrCode): Promise<QrCode>;
  getQrCodeData(qrCode: string): Promise<QrCode | undefined>;
  incrementQrScanCount(qrCode: string): Promise<void>;

  // Consumer operations
  recordConsumerScan(scan: InsertConsumerScan): Promise<ConsumerScan>;
  getTraceabilityData(qrCode: string): Promise<any>;

  // Notification operations
  createNotification(notification: InsertNotification): Promise<Notification>;
  getUserNotifications(userId: string, limit?: number): Promise<Notification[]>;
  getUnreadNotificationCount(userId: string): Promise<number>;
  markNotificationAsRead(notificationId: string, userId: string): Promise<void>;
  markAllNotificationsAsRead(userId: string): Promise<void>;

  // Analytics and reporting
  getDashboardStats(): Promise<any>;
  getComplianceMetrics(): Promise<any>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    try {
      console.log(username, "username in storage (before query)");
      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.username, username));
      console.log(user, "user in storage (after query)");
      return user;
    } catch (err) {
      console.error("DB error in getUserByUsername:", err);
      throw err;
    }
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(
    userData: Omit<User, "id" | "createdAt" | "updatedAt">
  ): Promise<User> {
    const [user] = await db
      .insert(users)
      .values({
        ...userData,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning();
    return user;
  }

  // Herb species operations
  async getAllHerbSpecies(): Promise<HerbSpecies[]> {
    return await db
      .select()
      .from(herbSpecies)
      .where(eq(herbSpecies.isActive, true));
  }

  async getHerbSpeciesById(id: string): Promise<HerbSpecies | undefined> {
    const [species] = await db
      .select()
      .from(herbSpecies)
      .where(eq(herbSpecies.id, id));
    return species;
  }

  async createHerbSpecies(species: InsertHerbSpecies): Promise<HerbSpecies> {
    const [newSpecies] = await db
      .insert(herbSpecies)
      .values(species)
      .returning();
    return newSpecies;
  }

  // Collection operations
  async createCollectionEvent(
    event: InsertCollectionEvent
  ): Promise<CollectionEvent> {
    const [newEvent] = await db
      .insert(collectionEvents)
      .values(event)
      .returning();
    return newEvent;
  }

  async updateCollectionEvent(
    id: string,
    updates: Partial<InsertCollectionEvent>
  ): Promise<CollectionEvent> {
    const [updatedEvent] = await db
      .update(collectionEvents)
      .set(updates)
      .where(eq(collectionEvents.id, id))
      .returning();
    return updatedEvent;
  }

  async getCollectionEventsByCollector(
    collectorId: string
  ): Promise<CollectionEvent[]> {
    return await db
      .select()
      .from(collectionEvents)
      .where(eq(collectionEvents.collectorId, collectorId))
      .orderBy(desc(collectionEvents.timestamp));
  }

  async getCollectionEventByBatchId(
    batchId: string
  ): Promise<CollectionEvent | undefined> {
    const [event] = await db
      .select()
      .from(collectionEvents)
      .where(eq(collectionEvents.batchId, batchId));
    return event;
  }

  async getRecentCollectionEvents(limit = 10): Promise<CollectionEvent[]> {
    return await db
      .select()
      .from(collectionEvents)
      .orderBy(desc(collectionEvents.timestamp))
      .limit(limit);
  }

  // Processing operations
  async createProcessingEvent(
    event: InsertProcessingEvent
  ): Promise<ProcessingEvent> {
    const [newEvent] = await db
      .insert(processingEvents)
      .values(event)
      .returning();
    return newEvent;
  }

  async getProcessingEventsByBatch(
    batchId: string
  ): Promise<ProcessingEvent[]> {
    return await db
      .select()
      .from(processingEvents)
      .where(eq(processingEvents.batchId, batchId))
      .orderBy(desc(processingEvents.timestamp));
  }

  async getProcessingEventsByProcessor(
    processorId: string
  ): Promise<ProcessingEvent[]> {
    return await db
      .select()
      .from(processingEvents)
      .where(eq(processingEvents.processorId, processorId))
      .orderBy(desc(processingEvents.timestamp));
  }

  // Lab testing operations
  async createLabTestEvent(event: InsertLabTestEvent): Promise<LabTestEvent> {
    const [newEvent] = await db.insert(labTestEvents).values(event).returning();
    return newEvent;
  }

  async getLabTestEventsByBatch(batchId: string): Promise<LabTestEvent[]> {
    return await db
      .select()
      .from(labTestEvents)
      .where(eq(labTestEvents.batchId, batchId))
      .orderBy(desc(labTestEvents.timestamp));
  }

  async getLabTestEventsByTechnician(
    technicianId: string
  ): Promise<LabTestEvent[]> {
    return await db
      .select()
      .from(labTestEvents)
      .where(eq(labTestEvents.technicianId, technicianId))
      .orderBy(desc(labTestEvents.timestamp));
  }

  // Manufacturing operations
  async createManufacturingEvent(
    event: InsertManufacturingEvent
  ): Promise<ManufacturingEvent> {
    const [newEvent] = await db
      .insert(manufacturingEvents)
      .values(event)
      .returning();
    return newEvent;
  }

  async getManufacturingEventById(
    productBatchId: string
  ): Promise<ManufacturingEvent | undefined> {
    const [event] = await db
      .select()
      .from(manufacturingEvents)
      .where(eq(manufacturingEvents.productBatchId, productBatchId));
    return event;
  }

  async getManufacturingEventsByManufacturer(
    manufacturerId: string
  ): Promise<ManufacturingEvent[]> {
    return await db
      .select()
      .from(manufacturingEvents)
      .where(eq(manufacturingEvents.manufacturerId, manufacturerId))
      .orderBy(desc(manufacturingEvents.timestamp));
  }

  // Blockchain operations
  async createBlockchainTransaction(
    transaction: InsertBlockchainTransaction
  ): Promise<BlockchainTransaction> {
    const [newTransaction] = await db
      .insert(blockchainTransactions)
      .values(transaction)
      .returning();
    return newTransaction;
  }

  async getBlockchainTransactionByHash(
    hash: string
  ): Promise<BlockchainTransaction | undefined> {
    const [transaction] = await db
      .select()
      .from(blockchainTransactions)
      .where(eq(blockchainTransactions.transactionHash, hash));
    return transaction;
  }

  async getLatestBlockchainTransaction(): Promise<
    BlockchainTransaction | undefined
  > {
    const [transaction] = await db
      .select()
      .from(blockchainTransactions)
      .orderBy(desc(blockchainTransactions.blockNumber))
      .limit(1);
    return transaction;
  }

  // QR Code operations
  async createQrCode(qrCode: InsertQrCode): Promise<QrCode> {
    const [newQrCode] = await db.insert(qrCodes).values(qrCode).returning();
    return newQrCode;
  }

  async getQrCodeData(qrCode: string): Promise<QrCode | undefined> {
    const [qrData] = await db
      .select()
      .from(qrCodes)
      .where(and(eq(qrCodes.qrCode, qrCode), eq(qrCodes.isActive, true)));
    return qrData;
  }

  async incrementQrScanCount(qrCode: string): Promise<void> {
    await db
      .update(qrCodes)
      .set({
        scanCount: sql`${qrCodes.scanCount} + 1`,
        lastScanned: new Date(),
      })
      .where(eq(qrCodes.qrCode, qrCode));
  }

  // Consumer operations
  async recordConsumerScan(scan: InsertConsumerScan): Promise<ConsumerScan> {
    const [newScan] = await db.insert(consumerScans).values(scan).returning();
    return newScan;
  }

  async getTraceabilityData(qrCode: string): Promise<any> {
    // Get QR code data
    const qrData = await this.getQrCodeData(qrCode);
    if (!qrData) return null;

    // Get collection event
    const collectionEvent = await this.getCollectionEventByBatchId(
      qrData.batchId
    );

    // Get processing events
    const processingEvents = await this.getProcessingEventsByBatch(
      qrData.batchId
    );

    // Get lab test events
    const labTestEvents = await this.getLabTestEventsByBatch(qrData.batchId);

    // Get manufacturing event if product batch
    let manufacturingEvent = null;
    if (qrData.productBatchId) {
      manufacturingEvent = await this.getManufacturingEventById(
        qrData.productBatchId
      );
    }

    // Get herb species information
    let herbSpecies = null;
    if (collectionEvent) {
      herbSpecies = await this.getHerbSpeciesById(collectionEvent.speciesId);
    }

    return {
      qrData,
      collectionEvent,
      processingEvents,
      labTestEvents,
      manufacturingEvent,
      herbSpecies,
    };
  }

  // Notification operations
  async createNotification(
    notification: InsertNotification
  ): Promise<Notification> {
    const [newNotification] = await db
      .insert(notifications)
      .values(notification)
      .returning();
    return newNotification;
  }

  async getUserNotifications(
    userId: string,
    limit = 20
  ): Promise<Notification[]> {
    return await db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt))
      .limit(limit);
  }

  async getUnreadNotificationCount(userId: string): Promise<number> {
    const [count] = await db
      .select({ count: sql<number>`count(*)` })
      .from(notifications)
      .where(
        and(eq(notifications.userId, userId), eq(notifications.isRead, false))
      );
    return count.count;
  }

  async markNotificationAsRead(
    notificationId: string,
    userId: string
  ): Promise<void> {
    await db
      .update(notifications)
      .set({ isRead: true })
      .where(
        and(
          eq(notifications.id, notificationId),
          eq(notifications.userId, userId)
        )
      );
  }

  async markAllNotificationsAsRead(userId: string): Promise<void> {
    await db
      .update(notifications)
      .set({ isRead: true })
      .where(
        and(eq(notifications.userId, userId), eq(notifications.isRead, false))
      );
  }

  // Analytics and reporting
  async getDashboardStats(): Promise<any> {
    const [totalCollections] = await db
      .select({ count: sql<number>`count(*)` })
      .from(collectionEvents);

    const [activeBatches] = await db
      .select({
        count: sql<number>`count(distinct ${collectionEvents.batchId})`,
      })
      .from(collectionEvents)
      .leftJoin(
        manufacturingEvents,
        eq(
          collectionEvents.batchId,
          sql`ANY(${manufacturingEvents.inputBatches})`
        )
      )
      .where(sql`${manufacturingEvents.id} IS NULL`);

    const [qrScansToday] = await db
      .select({ count: sql<number>`count(*)` })
      .from(consumerScans)
      .where(gte(consumerScans.timestamp, sql`CURRENT_DATE`));

    const [complianceRate] = await db
      .select({
        total: sql<number>`count(*)`,
        compliant: sql<number>`count(*) filter (where ${collectionEvents.isWithinGeofence} = true)`,
      })
      .from(collectionEvents);

    return {
      totalCollections: totalCollections.count,
      activeBatches: activeBatches.count,
      qrScansToday: qrScansToday.count,
      complianceRate:
        complianceRate.total > 0
          ? ((complianceRate.compliant / complianceRate.total) * 100).toFixed(1)
          : 0,
    };
  }

  async getComplianceMetrics(): Promise<any> {
    const [geoCompliance] = await db
      .select({
        total: sql<number>`count(*)`,
        valid: sql<number>`count(*) filter (where ${collectionEvents.isWithinGeofence} = true)`,
        outOfBounds: sql<number>`count(*) filter (where ${collectionEvents.isWithinGeofence} = false)`,
      })
      .from(collectionEvents);

    const [qualityDistribution] = await db
      .select({
        gradeA: sql<number>`count(*) filter (where ${collectionEvents.qualityGrade} = 'A')`,
        gradeB: sql<number>`count(*) filter (where ${collectionEvents.qualityGrade} = 'B')`,
        gradeC: sql<number>`count(*) filter (where ${collectionEvents.qualityGrade} = 'C')`,
        total: sql<number>`count(*)`,
      })
      .from(collectionEvents);

    const [blockchainMetrics] = await db
      .select({
        totalTransactions: sql<number>`count(*)`,
        failedValidations: sql<number>`count(*) filter (where ${blockchainTransactions.isValid} = false)`,
      })
      .from(blockchainTransactions);

    return {
      geoCompliance: {
        total: geoCompliance.total,
        valid: geoCompliance.valid,
        outOfBounds: geoCompliance.outOfBounds,
        rate:
          geoCompliance.total > 0
            ? ((geoCompliance.valid / geoCompliance.total) * 100).toFixed(1)
            : 0,
      },
      qualityDistribution: {
        gradeA:
          qualityDistribution.total > 0
            ? (
                (qualityDistribution.gradeA / qualityDistribution.total) *
                100
              ).toFixed(0)
            : 0,
        gradeB:
          qualityDistribution.total > 0
            ? (
                (qualityDistribution.gradeB / qualityDistribution.total) *
                100
              ).toFixed(0)
            : 0,
        gradeC:
          qualityDistribution.total > 0
            ? (
                (qualityDistribution.gradeC / qualityDistribution.total) *
                100
              ).toFixed(0)
            : 0,
      },
      blockchain: {
        totalTransactions: blockchainMetrics.totalTransactions,
        failedValidations: blockchainMetrics.failedValidations,
      },
    };
  }
}

export const storage = new DatabaseStorage();
