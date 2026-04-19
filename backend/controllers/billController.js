const db = require('../db');

// Create Comprehensive Bill
exports.createBill = async (req, res) => {
  const { billing_period_id, flat_id, arrears_amount, interest_amount, other_adjustments, line_items, notes } = req.body;
  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');
    
    // Calculate totals
    const currentBase = (line_items || []).reduce((sum, item) => sum + parseFloat(item.amount || 0), 0);
    const arrears = parseFloat(arrears_amount || 0);
    const interest = parseFloat(interest_amount || 0);
    const adjustments = parseFloat(other_adjustments || 0);
    
    const tax_amount = 0; // Keeping simple for now
    
    // Calculate total amount payable
    const total = currentBase + tax_amount + arrears + interest + adjustments;
    const bill_number = `INV-${Date.now()}`;
    
    // Insert into bills
    const billRes = await client.query(
      `INSERT INTO bills (billing_period_id, flat_id, bill_number, base_amount, tax_amount, arrears_amount, interest_amount, other_adjustments, total_amount, status, notes) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'pending', $10) RETURNING *`,
      [billing_period_id, flat_id, bill_number, currentBase, tax_amount, arrears, interest, adjustments, total, notes]
    );
    
    const createdBill = billRes.rows[0];

    // Insert line items
    if (line_items && line_items.length > 0) {
      for (let item of line_items) {
        if (parseFloat(item.amount) > 0) {
           await client.query(
             `INSERT INTO bill_line_items (bill_id, charge_category_id, description, basis, quantity, unit_rate, amount, total_amount)
              VALUES ($1, $2, $3, 'fixed', 1, $4, $5, $6)`,
             [createdBill.id, item.charge_category_id, item.description || '', item.amount, item.amount, item.amount]
           );
        }
      }
    }

    await client.query('COMMIT');
    res.status(201).json(createdBill);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ error: 'Failed to create comprehensive bill' });
  } finally {
    client.release();
  }
};

// Get All Bills
exports.getAllBills = async (req, res) => {
  try {
    const query = `
      SELECT b.*, f.flat_number, w.name as wing_name, m.full_name as member_name
      FROM bills b
      LEFT JOIN flats f ON b.flat_id = f.id
      LEFT JOIN wings w ON f.wing_id = w.id
      LEFT JOIN flat_memberships fm ON fm.flat_id = f.id AND fm.status = 'active' AND fm.is_primary = true
      LEFT JOIN members m ON fm.member_id = m.id
      ORDER BY b.created_at DESC
    `;
    const result = await db.query(query);
    res.status(200).json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to retrieve bills' });
  }
};

exports.getBillById = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await db.query('SELECT * FROM bills WHERE id = $1', [id]);
    if(result.rows.length === 0) return res.status(404).json({ error: 'Bill not found' });
    
    // Also attach line items
    const lineItems = await db.query('SELECT * FROM bill_line_items WHERE bill_id = $1', [id]);
    const bill = result.rows[0];
    bill.line_items = lineItems.rows;
    
    res.status(200).json(bill);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve bill' });
  }
};

exports.getOutstandingByFlat = async (req, res) => {
  const { flat_id } = req.params;
  try {
    const result = await db.query('SELECT * FROM v_flat_outstanding WHERE flat_id = $1', [flat_id]);
    res.status(200).json(result.rows[0] || { total_outstanding: 0, overdue_amount: 0 });
  } catch(err) {
    res.status(500).json({ error: 'Failed to fetch outstanding' });
  }
};

exports.deleteBill = async (req, res) => {
  const client = await db.pool.connect();
  const { id } = req.params;
  try {
    await client.query('BEGIN');
    await client.query('DELETE FROM bill_line_items WHERE bill_id = $1', [id]);
    await client.query('DELETE FROM bills WHERE id = $1', [id]);
    await client.query('COMMIT');
    res.status(200).json({ message: 'Bill deleted.' });
  } catch(err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: 'Failed to delete bill. Might have existing payments assigned.' });
  } finally {
    client.release();
  }
};
