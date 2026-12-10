from collections.abc import MutableMapping
from logging.config import fileConfig
from typing import Literal

from sqlalchemy import create_engine, pool

import app.models  # noqa: F401
from alembic import context
from app.core.config import get_settings
from app.db.base import Base

# this is the Alembic Config object, which provides
# access to the values within the .ini file in use.
config = context.config
settings = get_settings()

# Interpret the config file for Python logging.
# This line sets up loggers basically.
if config.config_file_name is not None:
  fileConfig(config.config_file_name)

# add your model's MetaData object here
# for 'autogenerate' support
# from myapp import mymodel
# target_metadata = mymodel.Base.metadata
target_metadata = Base.metadata


def include_name(
  name: str | None,
  type_: str,
  parent_names: MutableMapping[
    Literal["schema_name", "table_name", "schema_qualified_table_name"],
    str | None,
  ],
) -> bool:
  if type_ == "table":
    return name in target_metadata.tables

  return True


# other values from the config, defined by the needs of env.py,
# can be acquired:
# my_important_option = config.get_main_option("my_important_option")
# ... etc.


def run_migrations_offline() -> None:
  """Run migrations without a database connection."""
  context.configure(
    url=settings.database_url,
    target_metadata=target_metadata,
    literal_binds=True,
    dialect_opts={"paramstyle": "named"},
  )

  with context.begin_transaction():
    context.run_migrations()


def run_migrations_online() -> None:
  """Run migrations using a database connection."""
  engine = create_engine(
    settings.database_url,
    poolclass=pool.NullPool,
    echo=False,
    hide_parameters=True,
  )

  try:
    with engine.connect() as connection:
      context.configure(
        connection=connection,
        target_metadata=target_metadata,
        include_schemas=False,
        include_name=include_name,
      )

      with context.begin_transaction():
        context.run_migrations()
  finally:
    engine.dispose()


if context.is_offline_mode():
  run_migrations_offline()
else:
  run_migrations_online()
