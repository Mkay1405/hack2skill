const db = require('../db');

exports.createPayment = async (req, res) => {
  const { flat_id, amount, mode, bill_id } = req.body;
  
  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');
    
    // 1. Get society_id from flat
    const flatRes = await client.query('SELECT society_id FROM flats WHERE id = $1', [flat_id]);
    if(flatRes.rows.length === 0) throw new Error('Flat not found');
    const society_id = flatRes.rows[0].society_id;

    // 2. Insert Payment
    const payment_number = `PAY-${Date.now()}`;
    const paymentRes = await client.query(
      `INSERT INTO payments (society_id, flat_id, payment_number, payment_date, amount, mode, status)
       VALUES ($1, $2, $3, $4, $5, $6, 'success') RETURNING *`,
      [society_id, flat_id, payment_number, new Date(), amount, mode]
    );
    const payment = paymentRes.rows[0];

    // 3. Allocate Payment if bill_id exists
    if(bill_id) {
      await client.query(
        `INSERT INTO payment_allocations (payment_id, bill_id, allocated_amount) VALUES ($1, $2, $3)`,
        [payment.id, bill_id, amount]
      );

      // 4. Update Bill Balance
      const billRes = await client.query(`SELECT balance_amount, paid_amount FROM bills WHERE id = $1`, [bill_id]);
      if(billRes.rows.length > 0) {
        const blnc = parseFloat(billRes.rows[0].balance_amount);
        const amt = parseFloat(amount);
        
        let newStatus = 'partial';
        if (blnc - amt <= 0) {
           newStatus = 'paid';
        }
        
        await client.query(
          `UPDATE bills 
           SET balance_amount = balance_amount - $1, 
               paid_amount = paid_amount + $1,
               status = CASE WHEN balance_amount - $1 <= 0 THEN 'paid'::bill_status ELSE 'partial'::bill_status END
           WHERE id = $2`,
          [amt, bill_id]
        );
      }
    }

    await client.query('COMMIT');
    res.status(201).json(payment);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ error: 'Failed to record payment', details: err.message });
  } finally {
    client.release();
  }
};

exports.getAllPayments = async (req, res) => {
  try {
    const query = `
      SELECT p.*, f.flat_number
      FROM payments p
      LEFT JOIN flats f ON p.flat_id = f.id
      ORDER BY p.created_at DESC
    `;
    const result = await db.query(query);
    res.status(200).json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to retrieve payments' });
  }
};
