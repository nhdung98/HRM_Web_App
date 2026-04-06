// server.js — Custom json-server entry point
// Each collection lives in its own file under data/.
// Adding a new collection: just create data/myCollection.json
//
// Usage: node server.js
//        node server.js --port 3001

import { createApp } from 'json-server/lib/app.js'
import { Observer } from 'json-server/lib/adapters/observer.js'
import { Low } from 'lowdb'
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { join, basename, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'

const __dirname = dirname(fileURLToPath(import.meta.url))
const DATA_DIR = join(__dirname, 'data')

// ---------------------------------------------------------------------------
// Custom multi-file lowdb adapter
// read()  → merges all data/*.json files into one object
// write() → writes each collection back to its own file
// ---------------------------------------------------------------------------
class MultiFileAdapter {
  read() {
    const db = {}
    const files = readdirSync(DATA_DIR).filter(f => f.endsWith('.json'))
    for (const file of files) {
      const key = basename(file, '.json')
      const raw = readFileSync(join(DATA_DIR, file), 'utf8')
      const parsed = JSON.parse(raw)
      // Normalise numeric IDs to strings (matches json-server's NormalizedAdapter)
      if (Array.isArray(parsed)) {
        parsed.forEach(item => {
          if (typeof item.id === 'number') item.id = String(item.id)
        })
        db[key] = parsed
      } else {
        db[key] = parsed
      }
    }
    return db
  }

  write(data) {
    for (const [key, value] of Object.entries(data)) {
      const filePath = join(DATA_DIR, `${key}.json`)
      writeFileSync(filePath, JSON.stringify(value, null, 2), 'utf8')
    }
  }
}

// ---------------------------------------------------------------------------
// Parse CLI args
// ---------------------------------------------------------------------------
const { values } = parseArgs({
  options: {
    port: { type: 'string', short: 'p', default: '3000' },
    host: { type: 'string', short: 'h', default: 'localhost' },
  },
  strict: false,
})
const PORT = parseInt(values.port)
const HOST = values.host

// ---------------------------------------------------------------------------
// Boot json-server
// ---------------------------------------------------------------------------
const adapter = new MultiFileAdapter()
const observer = new Observer(adapter)
const db = new Low(observer, {})

await db.read()

const app = createApp(db, { logger: false })

app.listen(PORT, () => {
  const collections = Object.keys(db.data)
  console.log(`\n🚀  JSON Server running at http://${HOST}:${PORT}`)
  console.log(`📂  Serving ${collections.length} collections from ./data/\n`)
  collections.forEach(k => {
    const count = Array.isArray(db.data[k]) ? `${db.data[k].length} records` : 'object'
    console.log(`    http://${HOST}:${PORT}/${k}  (${count})`)
  })
  console.log()
})
