# Chapterr

**Chapterr** is an Overseerr-style ebook and audiobook request management application. It allows users to search for books, request ebooks and audiobooks, and integrates with Prowlarr for automated downloads.

## Features

- **Book Search**: Search millions of books using the Open Library API
- **Request Management**: Request ebooks and audiobooks with approval workflow
- **Prowlarr Integration**: Connect with Prowlarr for automated book discovery (supports MyAnonamouse and other indexers)
- **User Management**: Local authentication with admin and user roles
- **Modern UI**: Beautiful, responsive interface inspired by Overseerr
- **Docker Support**: Easy deployment with Docker and docker-compose

## Quick Start

### Using Docker (Recommended)

1. Clone the repository:
```bash
git clone https://github.com/YourBr0ther/Chapterr.git
cd Chapterr
```

2. Create a `.env` file:
```bash
cp .env.example .env
```

3. Edit `.env` with your settings:
```env
JWT_SECRET=your-secure-secret-key
```

4. Start with Docker Compose:
```bash
docker-compose up -d
```

5. Access Chapterr at `http://localhost:5055`

6. Register your account (first user becomes admin)

7. Configure Prowlarr connection in **Admin Settings**

### Manual Installation

1. Install dependencies:
```bash
npm install
```

2. Set up the database:
```bash
npm run db:push
npm run db:seed  # Optional: creates admin user
```

3. Start development server:
```bash
npm run dev
```

4. For production:
```bash
npm run build
npm start
```

## Default Credentials

If you run the database seed, a default admin account is created:
- **Email**: admin@chapterr.local
- **Password**: admin123

**Important**: Change these credentials after first login!

## Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | SQLite database path | `file:./chapterr.db` |
| `JWT_SECRET` | Secret for JWT tokens | Required |
| `NEXT_PUBLIC_APP_URL` | Application URL | `http://localhost:3000` |

### Prowlarr Setup

1. Log in as admin
2. Go to **Admin Settings**
3. Enter your Prowlarr URL (e.g., `http://192.168.1.100:9696`)
4. Enter your Prowlarr API key
5. Click **Test Connection** to verify

Once connected, Chapterr will search all your configured indexers (including MyAnonamouse) through Prowlarr.

## Docker Compose

```yaml
version: '3.8'

services:
  chapterr:
    image: ghcr.io/yourbr0ther/chapterr:latest
    container_name: chapterr
    restart: unless-stopped
    ports:
      - "5055:3000"
    environment:
      - JWT_SECRET=your-secret-key
    volumes:
      - chapterr-data:/app/data

volumes:
  chapterr-data:
```

## Tech Stack

- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Prisma ORM
- **Database**: SQLite
- **Authentication**: JWT with bcrypt
- **Book Data**: Open Library API
- **Download Integration**: Prowlarr

## Development

```bash
# Install dependencies
npm install

# Generate Prisma client
npm run db:generate

# Push database schema
npm run db:push

# Start development server
npm run dev

# Run linter
npm run lint

# Build for production
npm run build
```

## License

MIT License - see LICENSE file for details.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Credits

- Inspired by [Overseerr](https://github.com/sct/overseerr)
- Book data from [Open Library](https://openlibrary.org)
- Built with [Next.js](https://nextjs.org) and [Tailwind CSS](https://tailwindcss.com)
