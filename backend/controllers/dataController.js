const db = require('../db');

// ==============================
// GET Endpoints (Dropdown logic)
// ==============================
exports.getSocieties = async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM societies ORDER BY name ASC');
    res.status(200).json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch societies' });
  }
};

exports.getWings = async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM wings ORDER BY name ASC');
    res.status(200).json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch wings' });
  }
};

exports.getFlats = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT f.*, w.name as wing_name 
      FROM flats f 
      LEFT JOIN wings w ON f.wing_id = w.id 
      ORDER BY w.name ASC, f.flat_number ASC
    `);
    res.status(200).json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch flats' });
  }
};

exports.getBillingPeriods = async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM billing_periods ORDER BY period_year DESC, period_month DESC');
    res.status(200).json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch billing periods' });
  }
};

exports.getChargeCategories = async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM charge_categories ORDER BY name ASC');
    res.status(200).json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch charge categories' });
  }
};

// ==============================
// POST Endpoints (Master Data Creation)
// ==============================
exports.createSociety = async (req, res) => {
  const { name, registration_no, address, city, state, pincode, late_fee_rate } = req.body;
  try {
    const result = await db.query(
      `INSERT INTO societies (name, registration_no, address, city, state, pincode, late_fee_rate) 
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [name, registration_no, address, city, state, pincode, late_fee_rate || 0]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create society' });
  }
};

exports.createWing = async (req, res) => {
  const { society_id, name, floors } = req.body;
  try {
    const result = await db.query(
      `INSERT INTO wings (society_id, name, floors) VALUES ($1, $2, $3) RETURNING *`,
      [society_id, name, floors]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create wing' });
  }
};

exports.createFlat = async (req, res) => {
  const { society_id, wing_id, flat_number, area_sqft, parking_slots } = req.body;
  try {
    const result = await db.query(
      `INSERT INTO flats (society_id, wing_id, flat_number, area_sqft, parking_slots) 
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [society_id, wing_id, flat_number, area_sqft, parking_slots || 0]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create flat' });
  }
};

exports.createChargeCategory = async (req, res) => {
  const { society_id, name, code, description, group_type, calculation_type } = req.body;
  try {
    const result = await db.query(
      `INSERT INTO charge_categories (society_id, name, code, description, group_type, calculation_type) 
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [society_id, name, code, description, group_type, calculation_type]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create charge category' });
  }
};

exports.createBillingPeriod = async (req, res) => {
  const { society_id, period_month, period_year, due_date, late_fee_date } = req.body;
  try {
    const result = await db.query(
      `INSERT INTO billing_periods (society_id, period_month, period_year, due_date, late_fee_date, status) 
       VALUES ($1, $2, $3, $4, $5, 'draft') RETURNING *`,
      [society_id, period_month, period_year, due_date, late_fee_date]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create billing period' });
  }
};

// ==============================
// GET SINGLE, PUT, DELETE 
// ==============================

// Societies
exports.getSocietyById = async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM societies WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Not found' });
    res.status(200).json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: 'DB Error' }); }
};
exports.updateSociety = async (req, res) => {
  const { name, registration_no, address, city, state, pincode, late_fee_rate } = req.body;
  try {
    const result = await db.query(
      `UPDATE societies SET name=$1, registration_no=$2, address=$3, city=$4, state=$5, pincode=$6, late_fee_rate=$7 
       WHERE id=$8 RETURNING *`,
      [name, registration_no, address, city, state, pincode, late_fee_rate || 0, req.params.id]
    );
    res.status(200).json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: 'DB Error' }); }
};
exports.deleteSociety = async (req, res) => {
  try { await db.query('DELETE FROM societies WHERE id = $1', [req.params.id]); res.status(200).json({ message: 'Deleted' }); }
  catch (err) { res.status(500).json({ error: 'Cannot delete: attached to existing records' }); }
};

// Wings
exports.getWingById = async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM wings WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Not found' });
    res.status(200).json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: 'DB Error' }); }
};
exports.updateWing = async (req, res) => {
  const { society_id, name, floors } = req.body;
  try {
    const result = await db.query(
      `UPDATE wings SET society_id=$1, name=$2, floors=$3 WHERE id=$4 RETURNING *`,
      [society_id, name, floors, req.params.id]
    );
    res.status(200).json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: 'DB Error' }); }
};
exports.deleteWing = async (req, res) => {
  try { await db.query('DELETE FROM wings WHERE id = $1', [req.params.id]); res.status(200).json({ message: 'Deleted' }); }
  catch (err) { res.status(500).json({ error: 'Cannot delete: attached to existing records' }); }
};

// Flats
exports.getFlatById = async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM flats WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Not found' });
    res.status(200).json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: 'DB Error' }); }
};
exports.updateFlat = async (req, res) => {
  const { society_id, wing_id, flat_number, area_sqft, parking_slots } = req.body;
  try {
    const result = await db.query(
      `UPDATE flats SET society_id=$1, wing_id=$2, flat_number=$3, area_sqft=$4, parking_slots=$5 WHERE id=$6 RETURNING *`,
      [society_id, wing_id, flat_number, area_sqft, parking_slots || 0, req.params.id]
    );
    res.status(200).json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: 'DB Error' }); }
};
exports.deleteFlat = async (req, res) => {
  try { await db.query('DELETE FROM flats WHERE id = $1', [req.params.id]); res.status(200).json({ message: 'Deleted' }); }
  catch (err) { res.status(500).json({ error: 'Cannot delete: attached to existing records' }); }
};

// Billing Periods
exports.getPeriodById = async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM billing_periods WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Not found' });
    res.status(200).json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: 'DB Error' }); }
};
exports.updateBillingPeriod = async (req, res) => {
  const { society_id, period_month, period_year, due_date, late_fee_date } = req.body;
  try {
    const result = await db.query(
      `UPDATE billing_periods SET society_id=$1, period_month=$2, period_year=$3, due_date=$4, late_fee_date=$5 WHERE id=$6 RETURNING *`,
      [society_id, period_month, period_year, due_date, late_fee_date, req.params.id]
    );
    res.status(200).json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: 'DB Error' }); }
};
exports.deleteBillingPeriod = async (req, res) => {
  try { await db.query('DELETE FROM billing_periods WHERE id = $1', [req.params.id]); res.status(200).json({ message: 'Deleted' }); }
  catch (err) { res.status(500).json({ error: 'Cannot delete: attached to existing records' }); }
};

// Charge Categories
exports.getChargeCategoryById = async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM charge_categories WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Not found' });
    res.status(200).json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: 'DB Error' }); }
};
exports.updateChargeCategory = async (req, res) => {
  const { society_id, name, code, description, group_type, calculation_type } = req.body;
  try {
    const result = await db.query(
      `UPDATE charge_categories SET society_id=$1, name=$2, code=$3, description=$4, group_type=$5, calculation_type=$6 WHERE id=$7 RETURNING *`,
      [society_id, name, code, description, group_type, calculation_type, req.params.id]
    );
    res.status(200).json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: 'DB Error' }); }
};
exports.deleteChargeCategory = async (req, res) => {
  try { await db.query('DELETE FROM charge_categories WHERE id = $1', [req.params.id]); res.status(200).json({ message: 'Deleted' }); }
  catch (err) { res.status(500).json({ error: 'Cannot delete: attached to existing line items' }); }
};
