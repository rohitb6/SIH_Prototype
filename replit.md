# Overview

AyuTrace is a blockchain-based botanical traceability system designed for Ayurvedic herbs. The system tracks herbs from collection to consumer through immutable blockchain records and geo-tagged verification. It serves collectors, processors, lab technicians, manufacturers, and consumers with different interfaces for their specific roles in the supply chain.

The project implements a full-stack web application that captures GPS-tagged collection events, processing activities, lab tests, and manufacturing steps. Each event is recorded on a blockchain with QR code generation for consumer verification.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The client uses React with TypeScript, built with Vite. The UI is constructed with shadcn/ui components and Tailwind CSS for styling. Navigation is handled by Wouter for client-side routing. State management uses TanStack Query for server state and React hooks for local state.

The application follows a role-based access pattern where different user types (collector, processor, lab_technician, manufacturer, consumer) see different interfaces and functionality.

## Backend Architecture  
The server runs on Express.js with TypeScript in ESM mode. Database operations use Drizzle ORM with a PostgreSQL database. Authentication is handled through Replit's OpenID Connect integration with session storage in the database.

The API follows RESTful conventions with dedicated routes for collection events, processing operations, lab testing, manufacturing, and consumer traceability queries. Each major operation creates blockchain records for immutability.

## Database Design
PostgreSQL database with Drizzle ORM for type-safe database operations. Key tables include:
- Users with role-based access control
- Herb species master data
- Collection events with GPS coordinates
- Processing events for various processing steps
- Lab test events for quality validation
- Manufacturing events for final product creation
- Blockchain transactions for immutable record keeping
- QR codes for consumer verification
- Consumer scan tracking

## Blockchain Implementation
Custom blockchain service that creates immutable records for supply chain events. Uses proof-of-work mining with configurable difficulty, Merkle tree validation, and validator signatures for consensus. Each supply chain event (collection, processing, testing, manufacturing) generates a blockchain transaction.

## Geolocation Features
GPS coordinate capture for collection events with geofencing validation against the Odisha Botanical Garden boundaries. Location data includes latitude, longitude, altitude, and accuracy measurements for traceability verification.

## Authentication & Authorization
Replit Auth integration with OpenID Connect for secure authentication. Role-based access control restricts functionality based on user roles. Session management uses PostgreSQL storage with secure cookie handling.

# External Dependencies

## Core Framework Dependencies
- **React 18** - Frontend framework with TypeScript
- **Express.js** - Backend web server framework
- **Vite** - Frontend build tool and development server
- **Drizzle ORM** - Type-safe database ORM for PostgreSQL

## Database & Storage
- **PostgreSQL** - Primary database (via DATABASE_URL environment variable)
- **Neon Database** - Serverless PostgreSQL provider
- **connect-pg-simple** - PostgreSQL session store

## Authentication
- **Replit Auth** - OpenID Connect authentication provider
- **Passport.js** - Authentication middleware

## UI Components & Styling
- **Radix UI** - Accessible component primitives
- **Tailwind CSS** - Utility-first CSS framework
- **Lucide React** - Icon library

## Development & Build Tools
- **TypeScript** - Type safety across the stack
- **ESBuild** - Production build bundling
- **PostCSS** - CSS processing with Autoprefixer

## Blockchain & Crypto
- **Node.js crypto module** - Cryptographic functions for blockchain hashing
- **Custom blockchain implementation** - Built-in proof-of-work system

## Form Handling & Validation
- **React Hook Form** - Form state management
- **Zod** - Runtime type validation and schema definition
- **@hookform/resolvers** - Form validation integration

## Data Fetching & State Management
- **TanStack Query** - Server state management and caching
- **Wouter** - Lightweight client-side routing