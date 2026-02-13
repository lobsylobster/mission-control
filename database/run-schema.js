const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

const pool = new Pool({
  host: '192.168.178.23',
  port: 49158,
  database: 'missioncontrol',
  user: 'lobsy_admin',
  password: 'L0bsy4u!',
});

async function runSchema() {
  try {
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    
    console.log('Running schema against database...');
    await pool.query(schema);
    console.log('✅ Schema applied successfully!');
    
    console.log('\n--- Verifying tables ---');
    const tables = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name
    `);
    console.log('Tables found:', tables.rows.map(r => r.table_name).join(', '));
    
    console.log('\n--- Checking agents ---');
    const agents = await pool.query('SELECT * FROM agents');
    console.log('Agents:');
    agents.rows.forEach(a => console.log(`  ${a.avatar_emoji} ${a.name} (${a.id}) - ${a.role}`));
    
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

runSchema();
