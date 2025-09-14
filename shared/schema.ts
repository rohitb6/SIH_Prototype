import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  decimal,
  integer,
  boolean,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: varchar("username").unique().notNull(),
  email: varchar("email").unique().notNull(), 
  password: varchar("password").notNull(), // hashed password
  firstName: varchar("first_name").notNull(),
  lastName: varchar("last_name").notNull(),
  profileImageUrl: varchar("profile_image_url"),
  role: varchar("role").notNull().default("consumer"), // collector, processor, lab_technician, manufacturer, consumer
  organizationId: varchar("organization_id"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Herb species master data
export const herbSpecies = pgTable("herb_species", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  scientificName: varchar("scientific_name").notNull(),
  commonName: varchar("common_name").notNull(),
  ayurvedicName: varchar("ayurvedic_name"),
  description: text("description"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Collection events - geo-tagged herb collection records
export const collectionEvents = pgTable("collection_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  batchId: varchar("batch_id").notNull().unique(),
  collectorId: varchar("collector_id").notNull(),
  speciesId: varchar("species_id").notNull(),
  latitude: decimal("latitude", { precision: 10, scale: 8 }).notNull(),
  longitude: decimal("longitude", { precision: 11, scale: 8 }).notNull(),
  altitude: decimal("altitude", { precision: 8, scale: 2 }),
  gpsAccuracy: decimal("gps_accuracy", { precision: 6, scale: 2 }),
  quantity: decimal("quantity", { precision: 10, scale: 3 }).notNull(), // in kg
  qualityGrade: varchar("quality_grade").notNull(), // A, B, C
  collectionNotes: text("collection_notes"),
  environmentalConditions: jsonb("environmental_conditions"), // temperature, humidity, etc
  photos: text("photos").array(), // array of photo URLs
  isWithinGeofence: boolean("is_within_geofence").default(false),
  blockchainHash: varchar("blockchain_hash"),
  timestamp: timestamp("timestamp").defaultNow(),
});

// Processing events - herb processing steps
export const processingEvents = pgTable("processing_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  batchId: varchar("batch_id").notNull(),
  processorId: varchar("processor_id").notNull(),
  processType: varchar("process_type").notNull(), // drying, grinding, extraction, etc
  processParameters: jsonb("process_parameters"), // temperature, duration, method, etc
  inputQuantity: decimal("input_quantity", { precision: 10, scale: 3 }),
  outputQuantity: decimal("output_quantity", { precision: 10, scale: 3 }),
  processNotes: text("process_notes"),
  qualityMetrics: jsonb("quality_metrics"),
  certificates: text("certificates").array(), // array of certificate URLs
  blockchainHash: varchar("blockchain_hash"),
  timestamp: timestamp("timestamp").defaultNow(),
});

// Lab testing events
export const labTestEvents = pgTable("lab_test_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  batchId: varchar("batch_id").notNull(),
  technicianId: varchar("technician_id").notNull(),
  testType: varchar("test_type").notNull(), // quality, purity, contamination, etc
  testParameters: jsonb("test_parameters"),
  testResults: jsonb("test_results"),
  complianceStatus: varchar("compliance_status").notNull(), // passed, failed, conditional
  testCertificate: varchar("test_certificate"), // certificate URL
  testDate: timestamp("test_date").notNull(),
  expiryDate: timestamp("expiry_date"),
  blockchainHash: varchar("blockchain_hash"),
  timestamp: timestamp("timestamp").defaultNow(),
});

// Manufacturing events
export const manufacturingEvents = pgTable("manufacturing_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  productBatchId: varchar("product_batch_id").notNull().unique(),
  manufacturerId: varchar("manufacturer_id").notNull(),
  inputBatches: text("input_batches").array(), // array of input batch IDs
  productName: varchar("product_name").notNull(),
  productType: varchar("product_type").notNull(), // tablet, powder, extract, etc
  formulation: jsonb("formulation"),
  quantity: decimal("quantity", { precision: 10, scale: 3 }).notNull(),
  packagingDetails: jsonb("packaging_details"),
  qrCode: varchar("qr_code").unique(),
  expiryDate: timestamp("expiry_date"),
  blockchainHash: varchar("blockchain_hash"),
  timestamp: timestamp("timestamp").defaultNow(),
});

// Blockchain transactions - immutable record of all supply chain events
export const blockchainTransactions = pgTable("blockchain_transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  transactionHash: varchar("transaction_hash").notNull().unique(),
  blockNumber: integer("block_number").notNull(),
  eventType: varchar("event_type").notNull(), // collection, processing, testing, manufacturing
  eventId: varchar("event_id").notNull(),
  previousHash: varchar("previous_hash"),
  merkleRoot: varchar("merkle_root"),
  payload: jsonb("payload").notNull(),
  validatorSignatures: jsonb("validator_signatures"),
  isValid: boolean("is_valid").default(true),
  timestamp: timestamp("timestamp").defaultNow(),
});

// QR code tracking
export const qrCodes = pgTable("qr_codes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  qrCode: varchar("qr_code").notNull().unique(),
  batchId: varchar("batch_id").notNull(),
  productBatchId: varchar("product_batch_id"),
  qrType: varchar("qr_type").notNull(), // batch, product
  scanCount: integer("scan_count").default(0),
  lastScanned: timestamp("last_scanned"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Consumer scan events
export const consumerScans = pgTable("consumer_scans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  qrCode: varchar("qr_code").notNull(),
  consumerIp: varchar("consumer_ip"),
  scanLocation: jsonb("scan_location"), // latitude, longitude
  userAgent: text("user_agent"),
  timestamp: timestamp("timestamp").defaultNow(),
});

// Notifications - system notifications for users
export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  type: varchar("type").notNull(), // collection, processing, testing, manufacturing, qr_scan, blockchain
  title: varchar("title").notNull(),
  message: text("message").notNull(),
  data: jsonb("data"), // additional notification data
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Export types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

export type InsertHerbSpecies = typeof herbSpecies.$inferInsert;
export type HerbSpecies = typeof herbSpecies.$inferSelect;

export type InsertCollectionEvent = typeof collectionEvents.$inferInsert;
export type CollectionEvent = typeof collectionEvents.$inferSelect;

export type InsertProcessingEvent = typeof processingEvents.$inferInsert;
export type ProcessingEvent = typeof processingEvents.$inferSelect;

export type InsertLabTestEvent = typeof labTestEvents.$inferInsert;
export type LabTestEvent = typeof labTestEvents.$inferSelect;

export type InsertManufacturingEvent = typeof manufacturingEvents.$inferInsert;
export type ManufacturingEvent = typeof manufacturingEvents.$inferSelect;

export type InsertBlockchainTransaction = typeof blockchainTransactions.$inferInsert;
export type BlockchainTransaction = typeof blockchainTransactions.$inferSelect;

export type InsertQrCode = typeof qrCodes.$inferInsert;
export type QrCode = typeof qrCodes.$inferSelect;

export type InsertConsumerScan = typeof consumerScans.$inferInsert;
export type ConsumerScan = typeof consumerScans.$inferSelect;

export type InsertNotification = typeof notifications.$inferInsert;
export type Notification = typeof notifications.$inferSelect;

// Insert schemas
export const insertHerbSpeciesSchema = createInsertSchema(herbSpecies).omit({
  id: true,
  createdAt: true,
});

export const insertCollectionEventSchema = createInsertSchema(collectionEvents).omit({
  id: true,
  timestamp: true,
  blockchainHash: true,
});

// Frontend collection schema - excludes server-generated fields
export const frontendCollectionEventSchema = createInsertSchema(collectionEvents).omit({
  id: true,
  timestamp: true,
  blockchainHash: true,
  batchId: true,
  collectorId: true,
  isWithinGeofence: true,
}).extend({
  // Explicitly ensure photos field is validated as array of strings
  photos: z.array(z.string()).optional().default([]),
});

export const insertProcessingEventSchema = createInsertSchema(processingEvents).omit({
  id: true,
  timestamp: true,
  blockchainHash: true,
});

export const insertLabTestEventSchema = createInsertSchema(labTestEvents).omit({
  id: true,
  timestamp: true,
  blockchainHash: true,
});

export const insertManufacturingEventSchema = createInsertSchema(manufacturingEvents).omit({
  id: true,
  timestamp: true,
  blockchainHash: true,
});

export const insertQrCodeSchema = createInsertSchema(qrCodes).omit({
  id: true,
  createdAt: true,
  scanCount: true,
  lastScanned: true,
});

export const insertConsumerScanSchema = createInsertSchema(consumerScans).omit({
  id: true,
  timestamp: true,
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true,
});

// Dashboard stats types
export interface DashboardStats {
  totalCollections: number;
  activeBatches: number;
  qrScansToday: number;
  complianceRate: number; // Changed to number only for safer calculations
}

// Compliance metrics types
export interface ComplianceMetrics {
  geoCompliance: {
    rate: number;
    compliant: number;
    total: number;
  };
  qualityDistribution: {
    A: number;
    B: number;
    C: number;
  };
  blockchain?: {
    totalTransactions: number;
    validTransactions: number;
  };
}
