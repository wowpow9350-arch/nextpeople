# Dating App

## Overview

This is a Korean-style dating application built with React, Express, and PostgreSQL. The app features a unique daily matching system where users receive curated matches throughout the day in time slots, which they can reveal and respond to with like/pass actions. The application emphasizes trust through clarity, emotional warmth, and progressive disclosure in its design approach, drawing inspiration from successful dating platforms like Bumble, Hinge, and Korean apps such as Amanda and GLAM.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React 18 with TypeScript, using Vite as the build tool and development server.

**Routing**: Client-side routing implemented with `wouter`, a lightweight routing library. Routes include login, registration (multi-step), account recovery, profile setup, profile editing, main matching interface, conversations, lounge (with bulletin boards and story section), search, and shop.

**State Management**: TanStack Query (React Query) for server state management, with optimistic updates and cache invalidation. Local component state managed with React hooks.

**UI Component Library**: Shadcn UI components built on Radix UI primitives, providing accessible and customizable components. The design system uses the "new-york" style variant with Tailwind CSS for styling.

**Form Handling**: React Hook Form with Zod resolvers for type-safe form validation.

**Design System**:
- Typography: Google Fonts "Noto Sans KR" (primary) paired with "Inter" (supporting)
- Color scheme: HSL-based theming with CSS custom properties for light/dark mode support
- Spacing: Tailwind's spacing scale (3, 4, 6, 8, 12, 16 units)
- Mobile-first responsive design with centered single-column layouts (max-w-md)

### Backend Architecture

**Framework**: Express.js with TypeScript running on Node.js.

**API Design**: RESTful API with JSON request/response format. Key endpoints include:
- Profile management:
  - `PUT /api/profile` - Initial profile setup with userId in body
  - `GET /api/profile/:userId` - Get user profile
  - `PUT /api/profile/:userId` - Update user profile (with field validation, excludes username/password/gender/profileCompleted)
- Match generation (`POST /api/matches/generate`)
- Match actions (`POST /api/matches/action`)
- Daily matches retrieval (`GET /api/matches/today/:userId`)
- Conversations list (`GET /api/conversations/:userId`)
- Conversation messages (`GET /api/conversations/:conversationId/messages`)
- Send message (`POST /api/conversations/:conversationId/messages`)
- Mark messages as read (`PUT /api/messages/read/:conversationId`)
- Lounge posts and interactions (POST/GET for posts, comments, reactions, interests)

**Middleware**: 
- JSON body parsing with raw body capture for webhooks
- Custom request logging middleware for API routes
- Error handling with descriptive error messages

**Development Setup**: Vite middleware integration for HMR during development, with separate production static file serving.

### Data Storage

**Database**: PostgreSQL using Neon serverless driver with WebSocket support.

**ORM**: Drizzle ORM for type-safe database queries and schema management.

**Schema Design**:
- `users` table: Core user profile with authentication credentials, personal details, lifestyle preferences, and profile completion status
- `dailyMatches` table: Time-slotted match records linking users with reveal timestamps
- `matchActions` table: User interactions (like/pass) on matches
- `conversations` table: 1:1 chat conversations between mutually matched users
- `messages` table: Individual messages within conversations with read status tracking

**Key Design Decisions**:
- UUID primary keys for all tables
- Array fields for multi-value attributes (photos, interests)
- Separate tables for matches and actions to enable analytics and match history
- Profile completion flag to guide onboarding flow

### Authentication

**Current Implementation**: Basic username/password authentication with phone verification flow (UI implemented, backend integration pending). Profile editing uses temporary user ID ("temp-user-id") for demo purposes; to be replaced with authenticated session-based user context.

**Session Management**: Connect-pg-simple for PostgreSQL-backed session storage (dependency present).

**Security Considerations**: Password storage and verification logic to be implemented with proper hashing (bcrypt or similar).

### External Dependencies

**Database**: 
- Neon Serverless PostgreSQL (@neondatabase/serverless)
- Connection pooling for efficient database access
- WebSocket support for serverless environments

**UI Components**:
- Radix UI primitives for accessible component foundation
- Embla Carousel for photo galleries
- Lucide React for icons
- date-fns for date manipulation

**Development Tools**:
- Replit-specific plugins for runtime error overlay, code mapping, and dev banner
- Drizzle Kit for database migrations
- ESBuild for server-side bundling in production

**Type Safety**:
- Zod for runtime schema validation
- Drizzle-zod for database schema to Zod schema conversion
- TypeScript path aliases (@/, @shared/, @assets/)

**Styling**:
- Tailwind CSS with custom configuration
- PostCSS with Autoprefixer
- Class variance authority for component variants
- clsx and tailwind-merge for class name composition