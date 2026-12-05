# replit.md

## Overview

A web scraping tool that extracts HTML, CSS, and JavaScript from any URL. Users enter a website URL, and the application fetches and displays the page's source code with syntax highlighting, along with statistics about the scraped content. The application maintains a history of recent scrapes stored in a PostgreSQL database.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript, using Vite as the build tool
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack React Query for server state and caching
- **Styling**: Tailwind CSS with CSS variables for theming (light/dark mode support)
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Animations**: Framer Motion for smooth transitions
- **Code Display**: PrismJS for syntax highlighting

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript (ES modules)
- **API Design**: RESTful endpoints with Zod schema validation
- **Web Scraping**: Cheerio for HTML parsing, native fetch for HTTP requests

### Data Storage
- **Database**: PostgreSQL with Drizzle ORM
- **Schema Location**: `shared/schema.ts` - contains table definitions and Zod validation schemas
- **Migrations**: Drizzle Kit for schema management (`npm run db:push`)

### Project Structure
```
├── client/           # React frontend
│   └── src/
│       ├── components/   # UI components (shadcn/ui in ui/)
│       ├── hooks/        # Custom React hooks
│       ├── lib/          # Utilities and query client
│       └── pages/        # Route components
├── server/           # Express backend
│   ├── index.ts      # Server entry point
│   ├── routes.ts     # API route handlers
│   ├── storage.ts    # Database operations
│   └── db.ts         # Database connection
└── shared/           # Shared types and schemas
    ├── schema.ts     # Drizzle schema + Zod validation
    └── routes.ts     # API contract definitions
```

### Key Design Patterns
- **Shared Schema**: TypeScript types and Zod schemas are shared between frontend and backend via `@shared/*` path alias
- **Type-Safe API**: Route definitions in `shared/routes.ts` define input/output schemas for compile-time safety
- **Database Abstraction**: `IStorage` interface in `storage.ts` allows for potential storage implementation swaps

## External Dependencies

### Database
- **PostgreSQL**: Primary database, connection via `DATABASE_URL` environment variable
- **Drizzle ORM**: Type-safe database queries and schema management
- **connect-pg-simple**: PostgreSQL session store (available but not currently active)

### Third-Party Libraries
- **Cheerio**: Server-side HTML parsing for web scraping
- **PrismJS**: Client-side syntax highlighting
- **Framer Motion**: Animation library
- **date-fns**: Date formatting utilities

### Build Tools
- **Vite**: Frontend bundling with HMR
- **esbuild**: Server-side bundling for production
- **tsx**: TypeScript execution for development

### Environment Requirements
- `DATABASE_URL`: PostgreSQL connection string (required)