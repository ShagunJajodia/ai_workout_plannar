// Conditional DB loader: use MSSQL when MSSQL_CONNECTION_STRING is set, otherwise use bundled SQLite
let db: any
if (process.env.MSSQL_CONNECTION_STRING) {
  db = require('./db.mssql').default
} else {
  db = require('./db.sqlite').default
}

export default db
