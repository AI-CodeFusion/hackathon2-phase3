# Database Configuration

## Neon PostgreSQL Setup

To use Neon PostgreSQL with this application:

1. Create a Neon PostgreSQL database
2. Get your connection string from the Neon dashboard
3. Update the `DATABASE_URL` in your `.env` file with the actual connection string:

```
DATABASE_URL=postgresql+psycopg2://username:password@ep-xxx-neon-db.region.provider.neon.tech/db_name?sslmode=require
```

## Local Development with SQLite

For local development, the application defaults to SQLite. The current `.env` file is configured to use SQLite:

```
DATABASE_URL=sqlite:///./task_api.db
```

This allows you to run the application without needing a PostgreSQL server.

## Running Migrations

If you're using PostgreSQL, you can run migrations using:

```bash
python run_migration.py
```

## Troubleshooting

- If you get JSON field errors, make sure your PostgreSQL driver supports JSON fields
- For connection issues, verify your network access to the Neon database
- Check that SSL settings are properly configured for Neon