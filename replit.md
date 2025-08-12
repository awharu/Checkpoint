# CheckPoint Alert - Police Checkpoint Tracking Application

## Overview

CheckPoint Alert is a real-time police checkpoint tracking application that allows users to report and view active police checkpoints (DUI, speed traps, and general police activities) on an interactive map. The application helps community members stay informed about police activities in their area.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management
- **UI Components**: Radix UI primitives with shadcn/ui component library
- **Styling**: Tailwind CSS with CSS variables for theming
- **Map Integration**: React Leaflet for interactive mapping functionality
- **Build Tool**: Vite for fast development and optimized builds

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API with JSON responses
- **Request Handling**: Express middleware for JSON parsing and logging
- **Error Handling**: Centralized error handling middleware

### Data Storage Solutions
- **Database**: PostgreSQL with Drizzle ORM (Active)
- **Database Provider**: Neon Database (serverless PostgreSQL)
- **Schema Management**: Drizzle Kit for migrations and schema management
- **Storage Implementation**: DatabaseStorage class using Drizzle ORM
- **Data Validation**: Zod schemas for type-safe data validation
- **Connection**: Database configured via DATABASE_URL environment variable

## Key Components

### Database Schema
- **Checkpoints Table**: Stores police checkpoint information including:
  - ID (UUID primary key)
  - Type (dui, speed, general)
  - Coordinates (latitude, longitude)
  - Address and description
  - Timestamp and confirmation metrics
  - Active status

### API Endpoints
- `GET /api/checkpoints` - Retrieve all active checkpoints
- `GET /api/checkpoints/:id` - Get specific checkpoint details
- `POST /api/checkpoints` - Create new checkpoint report
- `PATCH /api/checkpoints/:id` - Update checkpoint (confirm/deny)

### Frontend Components
- **MapContainer**: Interactive map with custom markers for different checkpoint types and route overlays
- **ReportSheet**: Enhanced form component with location services and validation for checkpoint reports
- **FilterSheet**: Filtering interface for checkpoint types and time ranges
- **AlertDetailSheet**: Detailed view and interaction for individual checkpoints
- **AppHeader**: Navigation header with routing, filtering, and menu controls
- **DestinationSearch**: Search interface for finding destinations and planning routes
- **RoutePanel**: Route selection and navigation interface with traffic information
- **RouteOverlay**: Map visualization of calculated routes with traffic-aware color coding

### Routing and Traffic Features
- **Traffic-Aware Routing**: Multiple route options with real-time traffic consideration
- **Checkpoint Avoidance**: Route calculation that avoids reported police checkpoints
- **Route Visualization**: Color-coded route display based on traffic levels (green/yellow/orange/red)
- **Destination Search**: Popular locations and address search functionality
- **Navigation Integration**: Route planning with turn-by-turn instructions

### UI Component System
- Comprehensive shadcn/ui component library
- Consistent design tokens and theming
- Responsive design with mobile-first approach
- Accessible components using Radix UI primitives

## Data Flow

1. **Checkpoint Creation**: Users submit reports through enhanced ReportSheet with location validation → API validates and stores in database
2. **Real-time Updates**: Frontend polls for updates using React Query with automatic cache invalidation
3. **Map Display**: Checkpoints are fetched and displayed as custom markers on the interactive map with route overlays
4. **Route Planning**: Users search destinations → routing service calculates traffic-aware routes avoiding checkpoints → routes displayed on map
5. **User Interactions**: Users can confirm/deny checkpoints, select routes, and start navigation
6. **Filtering**: Client-side filtering by checkpoint type, time range, and distance

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: Serverless PostgreSQL database connection
- **drizzle-orm**: Type-safe ORM for database operations
- **@tanstack/react-query**: Server state management and caching
- **react-leaflet**: React wrapper for Leaflet mapping library
- **wouter**: Minimal routing library for React

### UI Dependencies
- **@radix-ui/***: Comprehensive set of accessible UI primitives
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Component variant handling
- **lucide-react**: Icon library

### Development Dependencies
- **vite**: Build tool and development server
- **typescript**: Type checking and compilation
- **drizzle-kit**: Database schema management

## Deployment Strategy

### Build Process
- **Frontend**: Vite builds React application to `dist/public`
- **Backend**: esbuild bundles Express server to `dist/index.js`
- **Database**: Drizzle Kit handles schema migrations

### Environment Configuration
- **Development**: Local development with Vite dev server and Express
- **Production**: Single Node.js process serving both API and static files
- **Database**: PostgreSQL connection via DATABASE_URL environment variable

### Development Workflow
- Hot module replacement for frontend development
- TypeScript compilation and type checking
- Database schema synchronization with `npm run db:push`

### Architecture Decisions

**Problem**: Need for real-time checkpoint tracking
**Solution**: Polling-based updates with React Query caching
**Rationale**: Simpler than WebSockets, sufficient for use case, automatic retry and background updates

**Problem**: Database flexibility during development
**Solution**: Abstract storage interface with in-memory fallback
**Rationale**: Allows development without database setup, easy testing, production uses PostgreSQL

**Problem**: UI consistency and accessibility
**Solution**: Radix UI with shadcn/ui component system
**Rationale**: Production-ready components, accessibility built-in, customizable design system

**Problem**: Map integration complexity
**Solution**: React Leaflet with custom marker components
**Rationale**: Mature mapping solution, React integration, customizable markers for different checkpoint types