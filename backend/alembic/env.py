import asyncio
import os
from logging.config import fileConfig

from sqlalchemy import engine_from_config, pool
from sqlalchemy.engine import Connection
from sqlalchemy.ext.asyncio import async_engine_from_config
from alembic import context

from src.models.task import Task
from src.models.user import User  # Assuming User model exists
from src.models.conversation import Conversation
from src.models.message import Message
from sqlmodel import SQLModel

# this is the Alembic Config object, which provides
# access to the values within the .ini file in use.
config = context.config

# Interpret the config file for Python logging.
# This line sets up loggers basically.
if config.config_file_name is not None:
    fileConfig(config.config_file_name)

# Add your model's MetaData object here
# for 'autogenerate' support
target_metadata = SQLModel.metadata

# Override the sqlalchemy.url from the environment variable
# For alembic, we need to use the sync driver (psycopg2) instead of async (asyncpg)
database_url = os.getenv('DATABASE_URL', '')
if database_url and database_url.startswith('postgresql+asyncpg'):
    # Convert asyncpg URL to psycopg2 URL for alembic
    database_url = database_url.replace('postgresql+asyncpg', 'postgresql+psycopg2')
elif not database_url:
    # If DATABASE_URL is not set in environment, try to get from config
    database_url = config.get_main_option('sqlalchemy.url', '')

config.set_main_option('sqlalchemy.url', database_url)


def run_migrations_offline() -> None:
    """Run migrations in 'offline' mode.

    This configures the context with just a URL
    and not an Engine, though an Engine is acceptable
    here as well.  By skipping the Engine creation
    we don't even need a DBAPI to be available.

    Calls to context.execute() here emit the given string to the
    script output.

    """
    url = config.get_main_option("sqlalchemy.url")

    # Check if URL is available
    if not url:
        # If URL is not set in config, try to get from environment
        import os
        url = os.getenv('DATABASE_URL', '')
        if url.startswith('postgresql+asyncpg'):
            # Convert asyncpg URL to psycopg2 URL for alembic
            url = url.replace('postgresql+asyncpg', 'postgresql+psycopg2')

    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=False,  # Changed from True to False
        dialect_opts={"paramstyle": "named"},
    )

    # In offline mode, we don't use transactions
    context.run_migrations()


def do_run_migrations(connection: Connection) -> None:
    context.configure(connection=connection, target_metadata=target_metadata)

    with context.begin_transaction():
        context.run_migrations()


async def run_async_migrations() -> None:
    """In this scenario we need to create an Engine
    and associate a connection with the context.

    """

    # For alembic, we'll use sync engine instead of async
    connectable = engine_from_config(
        config.get_section(config.config_ini_section),
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )

    with connectable.connect() as connection:
        do_run_migrations(connection)

    connectable.dispose()


def run_migrations_online() -> None:
    """Run migrations in 'online' mode."""

    # For alembic, we'll run synchronously instead of asynchronously
    import asyncio
    asyncio.run(run_async_migrations())


import os

# Determine mode based on whether we're upgrading or generating
# For upgrade/downgrade operations, use online mode to connect to the database
# For revision generation, we can use offline mode
if os.environ.get('ONLINE_MIGRATION', 'false').lower() == 'true':
    run_migrations_online()
else:
    # Check if this is a revision command (which can run offline)
    import sys
    if len(sys.argv) > 1 and 'revision' in sys.argv:
        run_migrations_offline()
    else:
        run_migrations_online()