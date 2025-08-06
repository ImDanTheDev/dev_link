import { env } from "bun";
import { Pool } from "pg";

export const db = new Pool({
    host: env.POSTGRES_HOST,
    port: +(env.POSTGRES_PORT || 3456),
    user: env.POSTGRES_USER,
    password: env.POSTGRES_PASSWORD,
    database: env.POSTGRES_DB
});