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
- Interest card viewing system:
  - `GET /api/interests/received` - Get all received interest cards with redacted preview for unviewed
  - `POST /api/interests/:interestId/view` - View interest card (costs 1 bonus, reveals full sender details)

**Middleware**: 
- JSON body parsing with raw body capture for webhooks
- Custom request logging middleware for API routes
- Error handling with descriptive error messages

**Development Setup**: Vite middleware integration for HMR during development, with separate production static file serving.

### Data Storage

**Database**: PostgreSQL using Neon serverless driver with WebSocket support.

**ORM**: Drizzle ORM for type-safe database queries and schema management.

**Schema Design**:
- `users` table: Core user profile with authentication credentials, personal details, lifestyle preferences (MBTI, religion, drinking, smoking), value-based preferences (personalValues, relationshipValues arrays with max 6 items each), profile completion status, and bonus balance
- `dailyMatches` table: Time-slotted match records linking users with reveal timestamps
- `matchActions` table: User interactions (like/pass) on matches
- `conversations` table: 1:1 chat conversations between mutually matched users
- `messages` table: Individual messages within conversations with read status tracking
- `interests` table: User-to-user interest expressions with view tracking (viewedAt, viewCost, refundedAt) for bonus-based card viewing system
- `bonusTransactions` table: Tracks all bonus credits/debits with transaction types and references

**Key Design Decisions**:
- UUID primary keys for all tables
- Array fields for multi-value attributes (photos, interests)
- Separate tables for matches and actions to enable analytics and match history
- Profile completion flag to guide onboarding flow

### Authentication

**Dual Authentication System**: Supports both legacy username/password and Replit Auth (Google, Apple, GitHub, X, email/password social login).

**Legacy Authentication**:
- Username/password with phone verification flow
- Passport local strategy for authentication
- Password hashing with bcrypt

**Replit Auth (OAuth)**:
- OpenID Connect integration via `openid-client` library
- Multi-provider support (Google, Apple, GitHub, X)
- Server-side token storage in `oauthTokenStore` (in-memory, isolated from sessions)
- Automatic token refresh with graceful error handling
- User creation with Zod validation via `createUserWithIdSchema`

**Session Management**: 
- PostgreSQL-backed sessions via `connect-pg-simple`
- Sessions table for persistent session storage
- OAuth tokens stored separately in `oauthTokenStore` (never in sessions)

**Security Hardening (Option B - Complete)**:
1. **OAuth Token Isolation**: Tokens stored exclusively in server-side memory (`oauthTokenStore`), never serialized into Express sessions
2. **Safe DTO for /api/auth/me**: Endpoint returns only non-sensitive fields, excluding:
   - `phone` (PII)
   - `birthDate` (PII)
   - `bonus` (sensitive financial data)
   - OAuth tokens (stored separately)
3. **Passport Serialization**: Only stores user ID and `replitAuth` flag in session
4. **Type Safety**: `createUserWithIdSchema` validates all Replit Auth user creation
5. **Token Lifecycle**: Tokens deleted on logout, refreshed on middleware checks
6. **Null Safety**: TypeScript guards ensure user objects exist before operations

**API Endpoints**:
- `GET /api/auth/me` - Returns safe user DTO (both auth methods)
- `POST /api/auth/login` - Legacy username/password login
- `POST /api/auth/logout` - Logout (clears session + OAuth tokens)
- `GET /api/auth/replit` - Initiate Replit Auth flow
- `GET /api/callback` - OAuth callback handler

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

## Recent Changes (November 2025)

### Value-Based Matching System
Added personal and relationship value selection to enhance profile depth and matching quality:

**Profile Fields**:
1. **Personal Values** (personalValues array, max 6): "성장과 발전", "안정과 평화", "자유와 독립성", "도전과 모험", "가족과 관계", "성공과 성취", "창의성과 표현", "정의와 공정", "재미와 즐거움", "배려와 공감"
2. **Relationship Values** (relationshipValues array, max 6): "솔직한 대화", "함께하는 시간", "서로의 공간 존중", "신뢰와 믿음", "따뜻한 스킨십", "서프라이즈와 이벤트", "공통 관심사 공유", "서로의 성장 지원", "금전적 투명성", "갈등 해결 능력"

**UI Components**:
- ValueSelector: Badge-based multi-select component with visual feedback for selection limits
- Integrated into ProfileSetup and Profile (edit) pages
- Displayed in match profiles alongside lifestyle preferences

**Technical Implementation**:
- Database schema updated with text array fields
- Form validation ensures max 6 selections per category
- Disabled state when selection limit reached



### Interest Card Viewing System
Implemented a complete bonus-based interest card viewing system with strong security and privacy protections:

**Features**:
1. **Blurred Preview**: Unviewed interest cards show only placeholder data (name='???', gender='unknown', empty photos)
2. **Paid Viewing**: Recipients pay 1 bonus to view full sender details
3. **Auto-Refund**: Unviewed interests are automatically refunded after 24 hours (hourly cron job)
4. **SenderPreview DTO**: Safe data transfer object excludes sensitive fields (password, phone, username, bonus)

**Security**:
- Transaction-based bonus operations with FOR UPDATE locks prevent race conditions
- Refund-then-view protection: cards marked as refunded cannot be viewed
- fromUserId and sender.id both redacted until payment
- All unviewed card fields use placeholder values (no gender leakage)

**Demo Data**:
- 6 demo users created on server startup: 3 female (지민, 수현, 유나), 3 male (민재, 동현, 지훈)
- 9 interests for testing the card viewing flow
- Login credentials: username (e.g., user_jimin), password (password123)
- Each user starts with 10 bonus

**Technical Implementation**:
- Idempotent seed system (server/seed.ts) runs on every startup
- Hourly cron job for automatic refunds (setInterval in routes.ts)
- ReceivedInterests page (/interests) with blur effect and confirmation dialog
- Type-safe with Partial<SenderPreview> throughout frontend