import Database from 'better-sqlite3'
import path from 'path'
import fs from 'fs'

const dataDir = path.join(process.cwd(), 'data')
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true })

const dbPath = path.join(dataDir, 'users.db')
const db = new Database(dbPath)

// Initialize tables (same as original lib/db.ts)
db.prepare(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    name TEXT NOT NULL,
    role TEXT CHECK(role IN ('USER', 'COACH', 'ADMIN')) DEFAULT 'USER',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  )
`).run()

// (Other table creation statements copied from original omitted for brevity - file preserved in repo)

export default db
