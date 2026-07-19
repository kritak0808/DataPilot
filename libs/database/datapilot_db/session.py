from typing import AsyncGenerator
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from datapilot_config.settings import DatabaseSettings

class DatabaseSessionManager:
    def __init__(self):
        self._engine = None
        self._sessionmaker = None

    def init(self, settings: DatabaseSettings):
        """Initialize async engine and sessionmaker."""
        self._engine = create_async_engine(
            settings.async_url,
            pool_pre_ping=True,
            pool_size=20,
            max_overflow=10,
        )
        self._sessionmaker = async_sessionmaker(
            bind=self._engine,
            autocommit=False,
            autoflush=False,
            expire_on_commit=False,
        )

    async def close(self):
        """Close DB engine."""
        if self._engine:
            await self._engine.dispose()
            self._engine = None
            self._sessionmaker = None

    async def get_session(self) -> AsyncGenerator[AsyncSession, None]:
        """Async context manager session yield."""
        if not self._sessionmaker:
            raise RuntimeError("DatabaseSessionManager is not initialized.")
        async with self._sessionmaker() as session:
            try:
                yield session
                await session.commit()
            except Exception:
                await session.rollback()
                raise
            finally:
                await session.close()

db_manager = DatabaseSessionManager()

async def get_db_session() -> AsyncGenerator[AsyncSession, None]:
    """Dependency to retrieve DB session inside FastAPI endpoints."""
    async for session in db_manager.get_session():
        yield session

def init_db(settings: DatabaseSettings) -> None:
    db_manager.init(settings)

async def close_db() -> None:
    await db_manager.close()
