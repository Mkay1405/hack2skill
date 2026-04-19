const db = require('../db');

// Create
exports.createMember = async (req, res) => {
  const { society_id, full_name, email, phone, pan_number, aadhaar_last4, flat_id } = req.body;
  
  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');
    
    // Fallback logic
    let sId = society_id;
    if (!sId) {
      const soc = await client.query('SELECT id FROM societies LIMIT 1');
      if (soc.rows.length > 0) sId = soc.rows[0].id;
    }
    if (!sId) throw new Error('No society_id available');

    const memberRes = await client.query(
      `INSERT INTO members (society_id, full_name, email, phone, pan_number, aadhaar_last4, is_committee, committee_role) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [sId, full_name, email, phone, pan_number, aadhaar_last4, false, null]
    );
    const member = memberRes.rows[0];

    // Link Flat if provided
    if (flat_id) {
      await client.query(
        `INSERT INTO flat_memberships (flat_id, member_id, start_date, status, member_role) 
         VALUES ($1, $2, $3, 'active', 'owner')`,
        [flat_id, member.id, new Date()]
      );
    }

    await client.query('COMMIT');
    res.status(201).json(member);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ error: 'Failed to create member' });
  } finally {
    client.release();
  }
};

// Read All
exports.getAllMembers = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT m.*, f.flat_number, f.id as flat_id, w.name as wing_name
      FROM members m
      LEFT JOIN flat_memberships fm ON m.id = fm.member_id AND fm.status = 'active'
      LEFT JOIN flats f ON fm.flat_id = f.id
      LEFT JOIN wings w ON f.wing_id = w.id
      ORDER BY m.created_at DESC
    `);
    res.status(200).json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to retrieve members' });
  }
};

// Read One
exports.getMemberById = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await db.query(`
      SELECT m.*, fm.flat_id 
      FROM members m
      LEFT JOIN flat_memberships fm ON m.id = fm.member_id AND fm.status = 'active'
      WHERE m.id = $1
    `, [id]);
    
    if (result.rows.length === 0) return res.status(404).json({ error: 'Member not found' });
    res.status(200).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to retrieve member' });
  }
};

// Update
exports.updateMember = async (req, res) => {
  const { id } = req.params;
  const { society_id, full_name, email, phone, pan_number, aadhaar_last4, flat_id } = req.body;
  
  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');

    // Update Member details
    const memberRes = await client.query(
      `UPDATE members 
       SET society_id = $1, full_name = $2, email = $3, phone = $4, pan_number = $5, aadhaar_last4 = $6 
       WHERE id = $7 RETURNING *`,
      [society_id, full_name, email, phone, pan_number, aadhaar_last4, id]
    );

    if (memberRes.rows.length === 0) {
      throw new Error('Member not found');
    }

    // Manage Flat alignment
    if (flat_id) {
      // Deactivate old active memberships for this member
      await client.query(
        `UPDATE flat_memberships SET status = 'past' WHERE member_id = $1 AND flat_id != $2 AND status = 'active'`,
        [id, flat_id]
      );

      // Check if new flat mapping already exists
      const existRes = await client.query(
        `SELECT id FROM flat_memberships WHERE member_id = $1 AND flat_id = $2`, [id, flat_id]
      );
      if (existRes.rows.length === 0) {
        await client.query(
          `INSERT INTO flat_memberships (flat_id, member_id, start_date, status, member_role) 
           VALUES ($1, $2, $3, 'active', 'owner')`,
          [flat_id, id, new Date()]
        );
      } else {
        await client.query(
          `UPDATE flat_memberships SET status = 'active' WHERE member_id = $1 AND flat_id = $2`, [id, flat_id]
        );
      }
    }

    await client.query('COMMIT');
    res.status(200).json(memberRes.rows[0]);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ error: err.message || 'Failed to update member' });
  } finally {
    client.release();
  }
};

// Delete
exports.deleteMember = async (req, res) => {
  const { id } = req.params;
  try {
    // Delete flat_memberships first because of constraints (or let CASCADE handle it, assuming CASCADE isn't there)
    await db.query(`DELETE FROM flat_memberships WHERE member_id = $1`, [id]);
    const result = await db.query('DELETE FROM members WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) return res.status(404).json({ error: 'Member not found' });
    res.status(200).json({ message: 'Member deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete member' });
  }
};
