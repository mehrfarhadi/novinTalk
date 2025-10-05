# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Tech Stack & Architecture

This is a T3 Stack application (Next.js 14) for a Persian laser equipment e-commerce platform called "دیجی لیزر" (Digi Laser). The application is built with:

- **Frontend**: Next.js 14 with App Router, React 18, TypeScript
- **Backend**: tRPC for type-safe APIs, Next.js API routes
- **Database**: PostgreSQL with Prisma ORM  
- **Authentication**: NextAuth.js with credentials provider (username/password)
- **Styling**: Tailwind CSS with Radix UI components
- **Content**: Rich text editing with TipTap
- **State Management**: TanStack Query for server state

## Key Commands

```bash
# Development
npm run dev              # Start development server
npm run dev:init         # Initialize development with startup script

# Database
npm run db:generate      # Generate and apply Prisma migrations
npm run db:migrate       # Deploy migrations to production
npm run db:push          # Push schema changes (development)
npm run db:studio        # Open Prisma Studio

# Code Quality
npm run check            # Run linting and type checking
npm run lint             # Run ESLint
npm run lint:fix         # Fix ESLint issues
npm run typecheck        # Run TypeScript type checking
npm run format:check     # Check Prettier formatting  
npm run format:write     # Apply Prettier formatting

# Build & Deploy
npm run build            # Build production bundle
npm run preview          # Build and start production preview
npm run start            # Start production server
```

## Database Schema Overview

The application has a complex schema for managing laser equipment with these main entities:

### Core Models
- **Device**: Main laser equipment with specs, images, categories
- **DeviceModel**: Specific models with technical specifications (power, temperature, cooling, etc.)
- **DeviceType**: Hierarchical categorization (parent-child relationships)
- **DeviceCategory**: Simple categorization system
- **Material & MaterialCapability**: Supported materials and thickness ranges

### Content Management
- **Product**: Legacy product system (still in use)
- **Gallery & GalleryMedia**: Media management for devices
- **Comment**: Review system with ratings and replies
- **ContactForm**: Lead capture forms

### User Management  
- **User**: Users with role-based permissions
- **Permission**: Fine-grained access control per data type
- **Company**: Business entity management

## Architecture Patterns

### File Organization
- `/src/app/` - Next.js App Router pages and layouts
- `/src/app/(dashboard)/` - Admin dashboard routes (protected)
- `/src/app/(site)/` - Public site routes  
- `/src/app/api/` - REST API endpoints
- `/src/components/` - Reusable React components
- `/src/server/api/` - tRPC router definitions
- `/prisma/` - Database schema and migrations

### Key Features
- **RTL Support**: Persian language with right-to-left layout
- **Admin Dashboard**: Full content management system
- **Device Management**: Complex equipment catalog with technical specs
- **Image Upload**: Custom media upload system to `/public/uploads/`
- **SEO Optimization**: Comprehensive metadata and structured data

### Authentication Flow
- NextAuth.js handles authentication with credentials provider (bcryptjs for password hashing)
- Role-based access with `isSuperAdmin` flag
- Permission system for granular data access control (canRead, canWrite, canDelete, canCreate)
- Middleware protection for admin routes in [src/middleware.ts](src/middleware.ts)
- Session stored as JWT with 30-day expiry

### API Patterns
- REST APIs in `/src/app/api/` for external integrations
- tRPC for type-safe internal APIs (currently minimal setup)
- Prisma for database operations with proper error handling

## Development Guidelines

### Database Changes
Always use Prisma migrations for schema changes:
```bash
npx prisma migrate dev --name descriptive_name
```

### Component Development
- Use existing Radix UI components from `/src/components/ui/`
- Follow Persian/RTL design patterns established in layout
- Implement proper loading states and error handling

### Media Handling
- Images upload to `/public/uploads/` with organized subdirectories
- Use the custom ImageUpload component for file management
- Support both images and videos in galleries

### Typography & Fonts
- Uses custom Persian font "RaviFaNum" configured in Tailwind
- Font files located in `/public/fonts/`
- Tailwind typography plugin configured for markdown content
- All text inherits theme colors for proper dark mode support

### Route Groups
- `(dashboard)` - Protected admin routes requiring authentication
- `(site)` - Public-facing routes with Header component

### Code Quality
Always run the full check before committing:
```bash
npm run check
```

This runs both linting and type checking to ensure code quality.

## Important Notes

### Image URL Rewrites
The Next.js config includes rewrites for serving uploaded media:
- `/uploads/galleries/:path*` → `/api/galleries/media/:path*`
- `/uploads/:path*` → `/api/uploads/:path*`

This allows static file serving through API routes for better control.

### Database Relationships
- Device-DeviceModel: One-to-many (devices can have multiple models)
- DeviceType: Self-referential hierarchy with parent-child relationships
- Comment: Self-referential for replies (parent-child comments)
- Material-DeviceModel: Many-to-many through MaterialCapability with thickness ranges
- Products use legacy system parallel to newer Device system

### Admin Scripts
- `scripts/startup-init.js` - Development initialization script
- `scripts/create-admin.js` - Creates admin user
- Database seeding available via `prisma/seed.ts`