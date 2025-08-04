# Overview

This is an enterprise-grade Oracle to Elasticsearch migration tool designed to facilitate complex data transformations and migrations. The application provides a comprehensive interface for managing database connections, creating sophisticated field mappings, testing transformations, and executing migrations with real-time monitoring capabilities.

The tool features a React-based frontend built with modern UI components and a Node.js/Express backend that handles API operations and data processing. It's designed to handle complex data transformations including:

- **Advanced Array Operations**: Flatten nested JSON arrays, filter by conditions, aggregate data
- **Business Rule Processing**: Loyalty tier mappings, address normalization, conditional logic
- **Complex Field Transformations**: Concatenation, calculations, date formatting, case conversion
- **Real-time Testing**: Live transformation preview with detailed error reporting
- **Visual Mapping Interface**: Drag-and-drop field mapping with transformation configuration
- **Performance Monitoring**: Real-time metrics, progress tracking, and system health monitoring

## Recent Updates (January 2025)

- ✅ **MAJOR REWRITE**: Complete technology stack migration from Node.js to Python 
- ✅ Implemented Python FastAPI backend with SQLAlchemy ORM and SQLite database
- ✅ Rebuilt React.js frontend with TypeScript and modern hooks
- ✅ Advanced transformation engine with 10+ transformation types (Python implementation)
- ✅ Visual drag-and-drop field mapping interface with real-time updates
- ✅ Enterprise-grade business rule framework for complex data processing
- ✅ Comprehensive HTML demo showcasing all migration tool features
- ✅ SQLite database with sample data seeding for immediate testing
- ✅ Unified application launcher (start_app.py) for easy development
- ✅ Full API documentation and testing laboratory interface

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Library**: Radix UI components with shadcn/ui styling system
- **Styling**: Tailwind CSS with CSS variables for theming support
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation

## Backend Architecture
- **Runtime**: Python with Flask/FastAPI framework
- **Language**: Python 3.11 with type hints
- **API Design**: RESTful API structure with organized route handlers
- **Data Storage**: SQLite database with SQLAlchemy ORM
- **Validation**: Pydantic models for request/response validation
- **Database**: SQLite for development with migration support

## Database Layer
- **Database**: SQLite for development and testing
- **ORM**: SQLAlchemy with declarative models
- **Schema Management**: Alembic for database migrations
- **Connection Handling**: Support for Oracle and Elasticsearch connections

## Key Features Architecture
- **Connection Management**: Abstract storage interface supporting Oracle and Elasticsearch
- **Advanced Field Mapping System**: Visual drag-and-drop interface with 10+ transformation types
- **Sophisticated Transformation Engine**: Complex array processing, business rules, and data validation
- **Business Logic Framework**: Configurable rules for loyalty tiers, address normalization, and data quality
- **Migration Execution**: Batch processing with configurable workers and real-time progress tracking
- **Real-time Monitoring**: Live dashboard with system metrics, performance analytics, and health status
- **Testing Laboratory**: Interactive transformation testing with JSON preview and error reporting

## Development Tools
- **Hot Reload**: Vite development server with HMR
- **Type Safety**: Full TypeScript coverage across frontend and backend
- **Code Quality**: Consistent styling with Prettier and ESLint configurations
- **Path Aliases**: Organized imports using TypeScript path mapping

# External Dependencies

## Core Framework Dependencies
- **@neondatabase/serverless**: Neon database client for PostgreSQL connections
- **drizzle-orm**: Type-safe ORM with PostgreSQL dialect support
- **drizzle-kit**: Database migration and schema management tools

## UI Framework Dependencies
- **@radix-ui/***: Complete set of headless UI components for accessibility
- **@tanstack/react-query**: Server state management and caching
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Type-safe variant generation for components
- **cmdk**: Command palette functionality

## Development Dependencies
- **vite**: Build tool and development server
- **@vitejs/plugin-react**: React support for Vite
- **tsx**: TypeScript execution for Node.js
- **wouter**: Minimal routing library for React

## Form and Validation
- **react-hook-form**: Performant form library with minimal re-renders
- **@hookform/resolvers**: Validation resolvers for React Hook Form
- **zod**: TypeScript-first schema validation

## Utility Libraries
- **date-fns**: Date manipulation utilities
- **clsx**: Conditional className utility
- **nanoid**: URL-safe unique ID generator
- **embla-carousel-react**: Carousel component for React

The application is designed to be database-agnostic with the storage interface, allowing for easy integration with various database systems while maintaining type safety throughout the stack.