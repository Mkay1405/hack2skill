const { Pool } = require('pg');

const pool = new Pool({
  connectionString: "postgresql://neondb_owner:npg_OT9ZHx8SErDA@ep-little-forest-a1nz1azx-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require",
});

async function inspectDb() {
  const client = await pool.connect();
  try {
    const tablesQuery = `
      SELECT table_schema, table_name 
      FROM information_schema.tables 
      WHERE table_schema NOT IN ('pg_catalog', 'information_schema')
      ORDER BY table_schema, table_name;
    `;
    const tables = await client.query(tablesQuery);
    console.log("\n=== TABLES ===");
    console.table(tables.rows);

    for (const table of tables.rows) {
      console.log(`\n=== COLUMNS IN ${table.table_schema}.${table.table_name} ===`);
      const colsQuery = `
        SELECT column_name, data_type, is_nullable, column_default
        FROM information_schema.columns
        WHERE table_schema = $1 AND table_name = $2
        ORDER BY ordinal_position;
      `;
      const cols = await client.query(colsQuery, [table.table_schema, table.table_name]);
      console.table(cols.rows);
    }
    
  } catch (err) {
    console.error("Error inspecting DB:", err.stack);
  } finally {
    client.release();
    pool.end();
  }
}

inspectDb();
