from __future__ import annotations

from dataclasses import dataclass
from typing import Optional

import oracledb

from app.core.settings import settings


@dataclass
class OraclePool:
    pool: oracledb.ConnectionPool


_pool: Optional[OraclePool] = None


def init_oracle_pool() -> None:
    global _pool
    if _pool is not None:
        return

    if not settings.oracle_dsn or not settings.oracle_user or not settings.oracle_password:
        return

    pool = oracledb.create_pool(
        user=settings.oracle_user,
        password=settings.oracle_password,
        dsn=settings.oracle_dsn,
        min=settings.oracle_pool_min,
        max=settings.oracle_pool_max,
        increment=settings.oracle_pool_increment,
        getmode=oracledb.POOL_GETMODE_WAIT,
    )

    _pool = OraclePool(pool=pool)


def close_oracle_pool() -> None:
    global _pool
    if _pool is None:
        return
    _pool.pool.close()
    _pool = None


def acquire_connection() -> oracledb.Connection:
    if _pool is None:
        raise RuntimeError("Oracle pool not initialized")
    return _pool.pool.acquire()


def ping() -> None:
    if not settings.oracle_dsn or not settings.oracle_user or not settings.oracle_password:
        raise RuntimeError("Oracle is not configured")
    conn = acquire_connection()
    try:
        with conn.cursor() as cur:
            cur.execute("SELECT 1 FROM dual")
            cur.fetchone()
    finally:
        conn.close()
