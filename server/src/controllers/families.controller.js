const pool = require('../db/pool');

async function getMyFamily(req, res, next) {
  try {
    const r = await pool.query('SELECT id,name,origin,created_at FROM families WHERE id = $1', [req.user.familyId]);
    if (!r.rows.length) return res.status(404).json({ error: 'Family not found' });
    res.json(r.rows[0]);
  } catch (err) {
    next(err);
  }
}

async function updateMyFamily(req, res, next) {
  try {
    const { name, origin } = req.body;
    if (!name) return res.status(400).json({ error: 'Missing name' });
    const r = await pool.query('UPDATE families SET name=$1, origin=$2 WHERE id=$3 RETURNING id,name,origin,created_at', [name, origin || null, req.user.familyId]);
    res.json(r.rows[0]);
  } catch (err) {
    // Handle duplicate family name error
    if (err.code === '23505') {
      return res.status(400).json({ error: 'A family with this name already exists' });
    }
    next(err);
  }
}

async function deleteMyFamily(req, res, next) {
  try {
    await pool.query('DELETE FROM families WHERE id = $1', [req.user.familyId]);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}

async function getFamilyStats(req, res, next) {
  try {
    // Get distribution of families by origin per city
    // We group people by their current_city and their family's origin
    const q = `
      SELECT 
        p.current_city as city,
        f.origin,
        COUNT(DISTINCT f.id) as family_count
      FROM people p
      JOIN families f ON p.family_id = f.id
      WHERE p.current_city IS NOT NULL AND f.origin IS NOT NULL
      GROUP BY p.current_city, f.origin
      ORDER BY p.current_city, family_count DESC
    `;
    const r = await pool.query(q);
    res.json(r.rows);
  } catch (err) {
    next(err);
  }
}

module.exports = { getMyFamily, updateMyFamily, deleteMyFamily, getFamilyStats };
