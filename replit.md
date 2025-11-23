# Supply Chain Tracker - Blockchain-Powered Logistics Platform

## Overview

Supply Chain Tracker is a professional full-stack web application that enables real-time tracking and management of products throughout the supply chain using blockchain technology. The platform serves multiple user roles (customers, manufacturers, retailers, suppliers, and administrators) with role-specific dashboards and features.

The application provides:
- Product tracking with blockchain-verified event logs
- Real-time notifications and status updates
- E-commerce shop for product ordering
- Customer relationship management
- Analytics and reporting dashboards
- AI-powered support assistant (Prime)
- Live chat support system

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Changes

**November 23, 2025 - Database Migration to PostgreSQL**
- ✅ **CRITICAL FIX**: Migrated from in-memory MemStorage to PostgreSQL DbStorage
  - User accounts now persist permanently across server restarts
  - Switched from @neondatabase/serverless to standard pg driver for compatibility
  - All CRUD operations now backed by PostgreSQL database
  - End-to-end testing verified: signup → logout → login → profile persistence
- ✅ **Login/Signup Bug Fixes**: Fixed button getting stuck in loading state
  - Improved error handling to always reset loading state
  - Better error messages for users when login/signup fails
  - Tested complete flow: signup → logout → login working perfectly
- ✅ **Role-Based Navigation**: Implemented dynamic sidebar based on user role
  - Customers see: Dashboard, Track Product, Shop, Settings
  - Manufacturers/Retailers/Suppliers/Admins see: All menu items (Dashboard, Track Product, Shop, Customers, Analytics, Support, Settings)
  - Navigation automatically filters based on user's role from localStorage
  - End-to-end tested for both customer and manufacturer roles
- ✅ Profile data loading: Profile page now fetches actual user data from `/api/auth/me` endpoint
- ✅ Profile updates: Save Changes button properly saves to database via `/api/users/profile` (PATCH)
- ✅ Profile picture upload: Camera button opens file picker with image file selection
- ✅ Image resize/crop: Integrated react-image-crop library with size validation (max 512x512, max 2MB)
- ✅ Backend support: Added POST `/api/users/avatar` endpoint for base64 image storage
- ✅ Avatar display: Uploaded profile picture now appears in top right corner of application
  - App.tsx fetches user data including avatar from `/api/auth/me`
  - TopBar component displays avatar image or initials fallback
  - Avatar updates in real-time after upload without page refresh
- ✅ Authentication fixes: 
  - Fixed localStorage key standardization from "token" to "accessToken" across Login.tsx, App.tsx
  - Fixed queryClient to properly include Authorization header with Bearer token
  - Removed incorrect "credentials" header property (it's a fetch option, not a header)
- ✅ End-to-end testing: Full signup → profile load → update → avatar upload → display flow validated

**November 23, 2025 - Shop Orders, Wishlist, and Support Chat - Critical Fixes**
- ✅ **Product Database Seeding**: Seeded 6 products (PROD-001 through PROD-006) into PostgreSQL
  - Products table uses both `id` (UUID) and `product_id` (text like "PROD-001")
  - Shop page displays real products from database
- ✅ **Authorization Fixed**: apiRequest function now includes Bearer token from localStorage
  - All POST/DELETE/PATCH requests properly authenticated
  - Fixed 401 errors on protected endpoints
- ✅ **Shop Order Placement**: Fixed order creation to actually save to database
  - Changed from console.log to real API calls using apiRequest
  - Backend route uses `getProductByProductId` to find products by text ID
  - Orders persist to PostgreSQL database
- ✅ **Wishlist Complete Overhaul**: Fixed all wishlist bugs and added authentication
  - **Authentication Guards**: Added login checks to prevent 401 errors
    - Wishlist page shows "Please login to view your wishlist" when not authenticated
    - Shop page shows "Login Required" toast when trying to add without login
    - Queries disabled when user not logged in (`enabled: isLoggedIn`)
  - **Product Matching Fix**: Changed from UUID comparison to text field comparison
    - Now compares `product.productId` fields (not `product.id`)
    - Fixed image display: uses `productImages[product.productId]` for correct lookup
    - Fixed mock products: added `productId` field to all mock entries
  - **Delete Operation Fix**: Delete button passes correct `productId` (text like "PROD-003")
    - Backend `removeFromWishlist` deletes by `wishlist.productId` field
    - DELETE /api/wishlist/:productId works correctly
  - **Database Integration**: POST `/api/wishlist` accepts `productId` in request body
    - Wishlist items save with user_id and product_id
    - All operations persist to PostgreSQL database
  - ✅ **End-to-end tested**: Not logged in → Login prompts | Logged in → Add → Display → Remove → Empty state
- ✅ **Support Chat Messages**: Support message sending works correctly
  - POST `/api/support/messages` with Authorization header
  - Messages persist to database and display after page refresh
  - Chat interface polls for new messages every 3 seconds

**November 23, 2025 - Customer Dashboard Enhancements & Interactive Features**
- ✅ **Customer-Specific Dashboard Metrics**: Implemented role-based metrics display
  - Customer role sees: Orders Placed, In Transit (confirmed orders), Shipped, Delivered
  - Other roles see: Active Products, Total Customers, Revenue, Active Shipments
  - New backend endpoint: GET `/api/dashboard/metrics` (customer-only access with role validation)
  - Backend method: `getCustomerDashboardMetrics()` counts orders by status
  - Status mapping: "confirmed" → In Transit, "shipped" → Shipped, "delivered" → Delivered
- ✅ **Interactive Detail Dialogs**: Made dashboard fully clickable with detail views
  - Created OrderDetailsDialog component for order information
  - Created ShipmentDetailsDialog component for shipment tracking details
  - Created ActivityDetailsDialog component for activity feed items
  - Dashboard metric cards, shipments, and activity items all clickable
  - All dialogs use shadcn Dialog component with proper styling
- ✅ **Product Images in Dashboard**: Enhanced shop section with visual appeal
  - Product cards in dashboard now display product images
  - Images imported from @assets matching Shop page
  - Improved visual consistency across the application
- ✅ **Live Tracking Updates**: Implemented real-time polling for shipment status
  - ProductTracking page polls API every 5 seconds using React Query refetchInterval
  - "Live Tracking" badge with animated radio icon displayed when tracking active
  - Last updated timestamp shows freshness of tracking data
  - Graceful fallback to mock data if API doesn't return results
- ✅ **Security Enhancement**: Role-based API access control
  - `/api/dashboard/metrics` endpoint validates customer role (403 for non-customers)
  - Frontend query has retry: false to prevent unnecessary retries on permission errors
  - Proper separation of customer vs non-customer metrics
- ✅ **End-to-end testing**: Complete flow validated
  - Customer signup → dashboard metrics display → clickable cards/dialogs
  - Product images in shop section → Live tracking with polling
  - All features tested successfully with Playwright

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React with Vite for development and production builds
- TypeScript for type safety across the application
- Wouter for client-side routing (lightweight React Router alternative)

**UI Component System**
- shadcn/ui component library built on Radix UI primitives
- TailwindCSS for styling with custom design system
- Design follows "New York" style variant from shadcn
- Custom color system with CSS variables for theming
- Support for light/dark modes via ThemeProvider context

**State Management**
- TanStack Query (React Query) for server state management
- Local React state for UI state
- Custom context providers for theme and authentication

**Animation & Interactivity**
- Framer Motion for page transitions and component animations
- Custom hover effects with scale transforms and shadow transitions
- Animated gradient background (GPU-accelerated, toggleable)
- Interactive tutorial system using react-joyride

**Key Design Patterns**
- Component-based architecture with reusable UI primitives
- Custom hooks for mobile detection and toast notifications
- Path aliases (@/, @shared/, @assets/) for clean imports
- Responsive-first design with mobile breakpoint at 768px

### Backend Architecture

**Server Framework**
- Express.js with TypeScript
- Dual entry points for development (Vite middleware) and production (static serving)
- Session-based architecture with JWT tokens

**Development vs Production**
- Development: Vite dev server with HMR (Hot Module Replacement)
- Production: Pre-built static assets served by Express
- Environment-aware configuration

**Authentication System**
- Password-based authentication with email and password
- JWT tokens for access (1h expiry) and refresh (7d expiry)
- bcrypt for password hashing with secure salt rounds
- Two authentication modes:
  - **Login**: Email + Password for existing users
  - **Sign Up**: Username + Email + Password + Confirm Password + Role selection
- Multi-role support: Customer, Manufacturer, Retailer, Supplier, Admin
- Password requirements: Minimum 6 characters
- Email uniqueness validation
- Session management with localStorage (accessToken, userId, role, username, email)

**API Design**
- RESTful endpoints under `/api` prefix
- Authentication middleware for protected routes
- Request/response logging with timing
- Error handling with appropriate HTTP status codes

**Storage Layer**
- Abstracted storage interface (IStorage) for flexibility
- PostgreSQL implementation (DbStorage) using Drizzle ORM and pg driver
- All user data, products, orders, and shipments persist permanently
- Schema defined and pushed to PostgreSQL using Drizzle Kit

### Data Architecture

**Database Schema (PostgreSQL via Drizzle ORM)**

Key tables:
- `users`: User accounts with role-based access (customer, manufacturer, retailer, supplier, admin)
- `otps`: Time-limited one-time passwords for authentication
- `products`: Product catalog with manufacturer relationships
- `orders`: Customer orders with status tracking
- `shipments`: Shipment tracking with blockchain integration
- `addresses`: User delivery addresses
- `support_tickets`: Customer support system
- `notifications`: User notification system

**Blockchain Integration**
- Planned smart contract (ShipmentLedger.sol) for immutable tracking events
- Hardhat for local blockchain development and deployment
- ethers.js for blockchain interactions
- Transaction hashes stored in database alongside tracking events

**ID Generation Patterns**
- Order IDs: `SCT-{timestamp}-{random}` format
- Product IDs: `PROD-{5-digit-number}` format
- Shipment IDs: `SHP-{timestamp}-{random}` format
- UUIDs for internal database records

### External Dependencies

**UI Component Libraries**
- Radix UI: Accessible component primitives (17+ components including Dialog, Dropdown, Select, Toast, etc.)
- shadcn/ui: Pre-styled components built on Radix
- Recharts: Data visualization for analytics charts
- cmdk: Command palette component
- Lucide React: Icon system

**Animation & Interaction**
- Framer Motion: Declarative animations and transitions
- react-joyride: Interactive tutorial/onboarding system

**Data Fetching & State**
- TanStack Query: Server state management with caching
- Custom query client with credentials support

**Authentication & Security**
- bcrypt: Password hashing (version 6.0.0)
- jsonwebtoken: JWT token generation and validation
- express-session: Session middleware (planned)
- connect-pg-simple: PostgreSQL session store (planned)

**Database & ORM**
- Drizzle ORM: Type-safe database toolkit for PostgreSQL
- pg: Standard PostgreSQL driver (node-postgres) for reliable connections
- drizzle-orm/node-postgres: Drizzle adapter for node-postgres
- drizzle-kit: Schema migrations and push

**Blockchain (Planned)**
- ethers.js: Ethereum library for smart contract interaction
- Hardhat: Development environment for Ethereum
- Local blockchain for development testing

**Email & Notifications (Planned)**
- Nodemailer or SendGrid: Email delivery for OTPs and notifications
- Socket.io: Real-time WebSocket connections for chat and live updates

**External APIs (Planned with Graceful Fallbacks)**
- Amazon/Flipkart Product APIs: Product catalog integration
- Ship24 API: Third-party shipment tracking
- OpenAI API: AI assistant (Prime) capabilities
- SMTP: Email delivery service

**Development Tools**
- Vite: Build tool and dev server
- esbuild: Production backend bundler
- TypeScript: Type checking across stack
- @replit/vite-plugin-*: Replit-specific development enhancements

**Styling & Design**
- TailwindCSS: Utility-first CSS framework
- PostCSS with Autoprefixer: CSS processing
- class-variance-authority: Variant-based component styling
- clsx + tailwind-merge: Conditional class composition

**Form Handling (Available)**
- @hookform/resolvers: Form validation resolvers
- drizzle-zod: Schema validation from database models