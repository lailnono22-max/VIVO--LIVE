# VIVO LIVE - Arabic Live Streaming Platform

## Overview

VIVO LIVE is a TikTok-style live streaming platform designed specifically for Arabic-speaking audiences. It provides mobile-first vertical video streaming experiences with real-time chat, virtual gifting, battle streams, and social features. The platform emphasizes cultural authenticity with RTL (right-to-left) layout, Arabic typography, and localized user experience.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Technology Stack:**
- React 18+ with TypeScript for type safety
- Vite as build tool and development server
- Wouter for lightweight client-side routing
- TanStack Query (React Query) for server state management
- Tailwind CSS with custom theme configuration for styling
- shadcn/ui component library with Radix UI primitives

**Design System:**
- Mobile-first responsive design (max-width: 448px container)
- Cairo font family optimized for Arabic readability
- RTL (right-to-left) layout by default
- Dark theme with glassmorphism effects and gradient overlays
- 9:16 aspect ratio for vertical video content
- Custom color system with purple/pink accent colors

**State Management:**
- AuthContext for global authentication state
- React Query for API data fetching and caching
- Local component state for UI interactions

**Key Frontend Features:**
- Real-time chat interface with WebSocket support
- Virtual gift system with animated effects
- Battle stream view with split-screen layout
- Avatar selection system (6 male, 6 female avatars)
- Bottom navigation with 5 main sections
- Particle.js background animations for login screen

### Backend Architecture

**Technology Stack:**
- Express.js server with TypeScript
- WebSocket server for real-time chat
- Supabase for authentication and database
- Drizzle ORM for type-safe database queries
- Session-based authentication with Supabase Auth

**API Design:**
- RESTful endpoints for CRUD operations
- JWT-based authentication via Supabase
- Authorization header pattern: `Bearer <token>`
- WebSocket for real-time chat messages

**Storage Layer:**
- Dual storage implementation:
  - `MemStorage`: In-memory storage for development/testing
  - `SupabaseStorage`: Production storage using Supabase PostgreSQL
- Storage abstraction via `IStorage` interface enables easy switching between implementations

**Core API Endpoints:**
- `GET /api/user/me` - Get authenticated user profile
- `GET /api/streams` - Fetch live streams (supports tab filtering)
- `GET /api/streams/:id` - Get specific stream details
- `GET /api/streams/:id/messages` - Fetch stream chat messages
- `GET /api/gifts` - Retrieve available virtual gifts
- WebSocket connection for real-time chat

### Database Schema

**Database Provider:** Supabase (PostgreSQL)

**Core Tables:**
1. **users** - User profiles with auto-generated unique user IDs (100000+)
   - Stores username, display name, bio, avatar, diamonds, coins
   - Tracks follower/following counts and live status
   - Optional agency affiliation

2. **streams** - Live streaming sessions
   - References user (streamer)
   - Supports regular streams and battle streams
   - Tracks viewer count, battle scores, live status

3. **chat_messages** - Real-time chat messages
   - Links to stream and user
   - Supports regular messages and gift messages

4. **gifts** - Virtual gift catalog
   - Defines gift properties (name, emoji, coin price, diamond value)

5. **followers** - User follow relationships

6. **transactions** - Financial transactions (coins, diamonds)

7. **notifications** - User notification system

8. **stream_views** - Stream viewing history

**Security:**
- Row Level Security (RLS) enabled on all tables
- Supabase Auth integration for user authentication
- JWT token validation on protected endpoints

### Authentication Flow

1. User signs up via Supabase Auth (email/password or OAuth providers)
2. Upon successful signup, user profile created with auto-generated user_id
3. Avatar selection page for choosing profile picture
4. Profile completion with display name and country selection
5. Session token stored in Supabase client
6. AuthContext manages authentication state across application
7. Protected routes validate JWT token via authorization header

**Supported Auth Methods:**
- Email/Password (primary)
- Google OAuth (configured in design)
- Facebook OAuth (configured in design)
- TikTok OAuth (configured in design)

### Real-time Features

**WebSocket Implementation:**
- WebSocket server runs alongside HTTP server
- Handles real-time chat messages during live streams
- Message broadcasting to all connected clients in stream room
- Support for regular messages and gift animations

**Real-time Data Flow:**
1. Client connects to WebSocket on stream view
2. Client joins stream room by stream ID
3. Messages sent via WebSocket with user info
4. Server broadcasts to all clients in room
5. Messages also persisted to database for history

## Recent Changes

### November 19, 2025 - Replit Environment Setup
- Installed Node.js 20 toolchain with npm, TypeScript, and development tools
- Configured Vite development server to run on port 5000 with host 0.0.0.0
- Added `allowedHosts: true` to Vite config to support Replit's proxy/iframe setup
- Created .gitignore file for Node.js projects
- Configured workflow "Start application" to run `npm run dev` on port 5000
- Added SUPABASE_URL and SUPABASE_ANON_KEY to environment secrets

### Setup Instructions

**Prerequisites:**
1. Supabase account and project
2. Database schema deployed (see SETUP-DATABASE.md)

**Environment Variables Required:**
- `SUPABASE_URL` - Your Supabase project URL
- `SUPABASE_ANON_KEY` - Your Supabase anonymous/public API key

**Development:**
- Run `npm install` to install dependencies
- Run `npm run dev` to start the development server
- Frontend and backend both run on port 5000
- WebSocket server available at `ws://localhost:5000/ws`

**Production:**
- Run `npm run build` to build both frontend and backend
- Run `npm start` to serve the production build

## External Dependencies

### Third-Party Services

**Supabase:**
- **Purpose:** Backend-as-a-Service providing authentication, PostgreSQL database, and real-time subscriptions
- **Integration:** Primary data store and auth provider
- **Environment Variables:** `SUPABASE_URL`, `SUPABASE_ANON_KEY`
- **Features Used:** Auth, PostgreSQL, Row Level Security

**Neon Database (Optional):**
- **Purpose:** Serverless PostgreSQL alternative
- **Integration:** Via Drizzle ORM with `@neondatabase/serverless`
- **Environment Variable:** `DATABASE_URL`
- **Note:** Application configured for both Supabase and Neon compatibility

### UI Component Libraries

**Radix UI:**
- Unstyled, accessible component primitives
- Used for: Dialog, Dropdown, Avatar, Accordion, Select, Tabs, Toast, etc.
- Ensures WCAG accessibility compliance

**shadcn/ui:**
- Pre-styled components built on Radix UI
- Configured with "new-york" style variant
- Customized with purple/pink theme colors

### Utility Libraries

**Particles.js:**
- Animated particle background on login screen
- CDN-loaded for visual enhancement

**Tailwind CSS:**
- Utility-first CSS framework
- Custom configuration with Arabic-optimized spacing
- Dark mode support via class strategy

**Date-fns:**
- Date manipulation and formatting
- Used for timestamp displays

**bcryptjs:**
- Password hashing for security
- Used in authentication flow

**Zod:**
- Runtime type validation
- Schema validation for API inputs via Drizzle

### Development Tools

**TypeScript:**
- Static type checking across frontend and backend
- Shared types in `/shared/schema.ts`

**Drizzle ORM:**
- Type-safe SQL query builder
- Schema definition and migrations
- Supports PostgreSQL dialect

**Vite:**
- Fast development server with HMR
- Production bundler for client code

**esbuild:**
- Fast backend bundler for production builds