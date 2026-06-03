const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./freeapi.db');
db.get("SELECT value FROM settings WHERE key = 'unified_api_key'", (err, row) => {
  if (err) {
    console.error(err);
  } else {
    console.log(row.value);
  }
  db.close();
});