require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

const DEFAULT_CATEGORIES = [
  { name: 'Sinking Fund', code: 'SINK_FUND', desc: 'Contribution to sinking fund' },
  { name: 'Subletting Charges', code: 'SUB_LET', desc: 'Charges for flat subletting' },
  { name: 'Service Charges', code: 'SRV_CHG', desc: 'Common society service charges' },
  { name: 'Insurance Premium', code: 'INS_PRM', desc: 'Building insurance premium allocation' },
  { name: 'Welfare Fund', code: 'WLF_FND', desc: 'Society welfare fund' },
  { name: 'Water Charges', code: 'WTR_CHG', desc: 'Monthly water consumption allocation' },
  { name: 'Additional Services Charges', code: 'ADD_SRV', desc: 'Other extra services' },
  { name: 'Water Pump Electricity Charges', code: 'WTR_PMP', desc: 'Electricity for pumping' },
  { name: 'Additional Repairing Charges', code: 'ADD_REP', desc: 'Routine or extra repairs' },
  { name: 'Penalty / Other', code: 'PENALTY', desc: 'Late fees or other penalties' }
];

async function seed() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    
    // Attempt to grab a society_id to assign these globally
    const socRes = await client.query('SELECT id FROM societies LIMIT 1');
    const societyId = socRes.rows.length > 0 ? socRes.rows[0].id : null;
    
    if (!societyId) {
      console.log('No society found! Categories cannot be seeded.');
      process.exit(1);
    }
    
    for (let i = 0; i < DEFAULT_CATEGORIES.length; i++) {
        const cat = DEFAULT_CATEGORIES[i];
        
        // ensure it doesn't already exist
        const exist = await client.query('SELECT id FROM charge_categories WHERE name = $1 AND society_id = $2', [cat.name, societyId]);
        if (exist.rows.length === 0) {
           await client.query(`
              INSERT INTO charge_categories (society_id, name, code, description, is_taxable, display_order, is_active)
              VALUES ($1, $2, $3, $4, false, $5, true)
           `, [societyId, cat.name, cat.code, cat.desc, i + 1]);
           console.log(`Seeded: ${cat.name}`);
        } else {
           console.log(`Skipped (Exists): ${cat.name}`);
        }
    }

    await client.query('COMMIT');
    console.log('Done Seeding Charge Categories.');
  } catch (e) {
    await client.query('ROLLBACK');
    console.error('Error:', e);
  } finally {
    client.release();
    process.exit(0);
  }
}

seed();
