# Bitcoin Block Explorer - mempool

## Overview

This is a Bitcoin block explorer application that mimics the design and functionality of mempool.space. The application provides a comprehensive interface for exploring Bitcoin blockchain data, including blocks, transactions, and mining statistics. It features a modern web interface with real-time data visualization, administrative controls for data management, and a responsive design optimized for both desktop and mobile devices.

The system is built as a full-stack web application with a React frontend and Express.js backend, designed to display Bitcoin blockchain information in an intuitive and visually appealing manner similar to popular block explorers.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The client-side application is built using React with TypeScript, utilizing a modern component-based architecture. The UI framework leverages shadcn/ui components built on top of Radix UI primitives, providing a consistent and accessible design system. The application uses Wouter for lightweight client-side routing and TanStack Query for efficient data fetching and state management.

The styling approach combines Tailwind CSS for utility-first styling with custom CSS variables for theme management, specifically designed to match the dark theme aesthetic of mempool.space. The design system includes custom color variables for Bitcoin-specific branding and mempool-themed colors.

### Backend Architecture
The server-side implementation uses Express.js with TypeScript, following a modular route-based architecture. The application implements session-based authentication using express-session with bcrypt for password hashing. The backend provides RESTful API endpoints for managing blocks, transactions, timeline data, and administrative functions.

The server architecture includes middleware for request logging, error handling, and authentication checks. During development, it integrates with Vite for hot module replacement and development server capabilities.

### Data Storage Solutions
The application uses a dual storage approach. For development and initial setup, it implements an in-memory storage system with the MemStorage class that maintains data in JavaScript Maps. For production deployment, it's configured to use PostgreSQL as the primary database with Drizzle ORM for type-safe database operations.

The database schema includes tables for admins, blocks, transactions, and timeline blocks, with proper relationships and constraints. Drizzle provides migrations support and type-safe query building.

### Authentication and Authorization
The application implements session-based authentication for administrative access. Admin users can log in through a dedicated login page, with sessions managed server-side. Protected routes use middleware to verify authentication status before allowing access to administrative features.

The authentication system includes password hashing with bcrypt, session management with configurable timeouts, and secure cookie handling. The frontend implements context-based authentication state management with React context.

### Component Architecture
The frontend follows a component-driven architecture with reusable UI components organized in a hierarchical structure. Key components include:

- **BlockCard**: Displays current block information with mining details
- **BlockTimeline**: Shows a visual timeline of recent blocks with color-coded fee ranges
- **TransactionList**: Renders transaction data with support for different transaction types
- **Navigation**: Provides site navigation with authentication controls
- **ProtectedRoute**: Handles route protection for administrative areas

The component system emphasizes reusability and follows React best practices with proper prop typing and component composition.

### State Management
The application uses TanStack Query (React Query) for server state management, providing caching, background updates, and error handling for API requests. Local component state is managed with React hooks, while authentication state is handled through React context.

The query client is configured with appropriate default options for the application's data fetching patterns, including disabled automatic refetching to reduce server load during development.

## External Dependencies

### UI and Styling
- **shadcn/ui**: Comprehensive component library built on Radix UI primitives
- **Radix UI**: Low-level UI primitives for building accessible components
- **Tailwind CSS**: Utility-first CSS framework for styling
- **Lucide React**: Icon library for consistent iconography
- **class-variance-authority**: Utility for creating component variants

### Data Management
- **Drizzle ORM**: Type-safe ORM for PostgreSQL database operations
- **drizzle-zod**: Integration between Drizzle ORM and Zod for schema validation
- **@neondatabase/serverless**: PostgreSQL database driver for serverless environments
- **TanStack Query**: Data fetching and caching library for React

### Development and Build Tools
- **Vite**: Fast build tool and development server
- **TypeScript**: Type-safe JavaScript for enhanced development experience
- **React**: Frontend framework for building user interfaces
- **Express.js**: Web framework for Node.js backend

### Authentication and Security
- **bcrypt**: Password hashing library for secure authentication
- **express-session**: Session management middleware for Express
- **connect-pg-simple**: PostgreSQL session store for express-session

### Form Handling and Validation
- **React Hook Form**: Performant forms library with minimal re-renders
- **@hookform/resolvers**: Resolvers for React Hook Form validation
- **Zod**: TypeScript schema validation library

### Utilities
- **date-fns**: Modern JavaScript date utility library
- **clsx**: Utility for constructing className strings conditionally
- **nanoid**: URL-safe unique string ID generator
- **wouter**: Minimalist routing library for React