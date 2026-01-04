const pool = require('./src/db/pool');
require('dotenv').config();

async function migrate() {
    const client = await pool.connect();
    try {
        console.log('Starting migration...');

        // 1. Add origin column if not exists
        await client.query(`
      ALTER TABLE families ADD COLUMN IF NOT EXISTS origin TEXT;
    `);
        console.log('Added origin column to families table.');

        // 2. Update existing families with sample origins
        const origins = {
            'Ben Ali': 'Andalusian (Muslim Spain)',
            'Trabelsi': 'Place-based (city/region of origin)',
            'Jedidi': 'Nickname or personal trait',
            'Gharbi': 'Place-based (city/region of origin)',
            'Bouazizi': 'Amazigh (Berber)',
            'Hammami': 'Occupational (profession-based)',
            'Jebali': 'Place-based (city/region of origin)',
            'Khelifi': 'Religious / scholarly',
            'Marzougui': 'Arab tribal',
            'Nasri': 'Andalusian (Muslim Spain)',
            'Oueslati': 'Amazigh (Berber)',
            'Saidi': 'Arab tribal',
            'Turki': 'Ottoman / Turkish',
            'Zarrouk': 'European / Mediterranean (Italian, Maltese, etc.)'
        };

        for (const [name, origin] of Object.entries(origins)) {
            await client.query(
                'UPDATE families SET origin = $1 WHERE name = $2',
                [origin, name]
            );
        }
        console.log('Updated existing families with origins.');

        console.log('Migration completed successfully.');
    } catch (err) {
        console.error('Migration failed:', err);
    } finally {
        client.release();
        process.exit();
    }
}

migrate();
