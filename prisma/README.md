# Prisma Database Directory

This directory contains all database-related files for StudyHub.

## Files

### `schema.prisma`

The main Prisma schema file defining:

- Database connection
- All data models (tables)
- Relations between models
- Indexes and constraints
- Enums

### `seed.ts`

Development seed script that populates the database with sample data:

- 3 sample users with different profiles
- 2 team profiles with GitHub data
- 3 courses (Machine Learning, Web Dev, Data Structures)
- Course materials and assignments
- Team matches and notifications
- Sample quiz with questions

## Common Commands

```bash
# Generate Prisma Client (run after schema changes)
npm run db:generate

# Push schema to database (development)
npm run db:push

# Create and run migrations (production)
npm run db:migrate

# Seed database with sample data
npm run db:seed

# Open Prisma Studio (database GUI)
npm run db:studio
```

## Development Workflow

1. **Make schema changes** in `schema.prisma`
2. **Generate client**: `npm run db:generate`
3. **Push to DB**: `npm run db:push`
4. **Seed data**: `npm run db:seed`
5. **Test with Studio**: `npm run db:studio`

## Production Workflow

1. **Make schema changes** in `schema.prisma`
2. **Create migration**: `npm run db:migrate`
3. **Commit migration files** to git
4. **Deploy**: Migrations run automatically on deployment

## Migrations Directory

The `migrations/` directory (created after first migration) contains:

- SQL migration files
- Migration history
- Rollback capabilities

## Notes

- Never manually edit migration files
- Always test migrations in development first
- Backup production data before running migrations
- Use `db:push` for rapid development
- Use `db:migrate` for production changes
