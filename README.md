# MemeSense

AI-powered meme search platform. Describe a situation in natural language and get the most relevant Telugu meme templates and reaction images.

## Tech Stack

- **Framework:** Next.js 15+ (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS + shadcn/ui
- **Animations:** Framer Motion, GSAP + ScrollTrigger, Lenis smooth scrolling
- **Database:** PostgreSQL with pgvector
- **ORM:** Prisma
- **Image Storage:** Cloudinary
- **AI:** OpenAI embeddings for semantic search

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL with [pgvector](https://github.com/pgvector/pgvector) extension
- Cloudinary account (for image uploads)
- OpenAI API key (for embeddings)

### Setup

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Configure your .env with:
# - DATABASE_URL
# - OPENAI_API_KEY
# - CLOUDINARY_* credentials

# Enable pgvector in PostgreSQL
# CREATE EXTENSION IF NOT EXISTS vector;

# Run migrations
npx prisma migrate dev

# Seed the database
npx prisma db seed

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

## Project Structure

```
app/           → Routes (landing, results, admin, favorites)
components/    → Reusable UI components
sections/      → Landing page sections
hooks/         → Custom React hooks
lib/           → Utilities, DB, search, embeddings
actions/       → Server actions
prisma/        → Database schema and migrations
types/         → TypeScript type definitions
```

## Features

### Phase 1-2: Setup & Landing Page
- Premium dark UI with purple accents
- Awwwards-style hero with floating meme cards
- Animated cursor, parallax, glassmorphism
- Trending memes, browse by actor/emotion
- Smooth scrolling with Lenis + GSAP

### Phase 3-4: Database & Admin
- Full Prisma schema with pgvector support
- Admin dashboard for uploading and managing memes
- Actor, movie, tag, and emotion management

### Phase 5-6: Search & Results
- Natural language semantic search
- Emotion extraction from queries
- Categorized results: Top Match, Similar, Savage, Funny
- Download, share, copy link, favorites

### Phase 7: User Features
- Favorites (localStorage)
- Search history
- Recently viewed memes

### Phase 8: Future
- Meme generator, GIF support, WhatsApp share
- Multi-language, user uploads, voting

## Architecture

- **Server Components** for data fetching (landing page, admin)
- **Client Components** for interactivity (search, animations)
- **Server Actions** for mutations (CRUD, search)
- **Mock data fallback** when database/API keys aren't configured
- **pgvector** for cosine similarity search on embeddings

## License

MIT
