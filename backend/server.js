const express = require('express');
const cors = require('cors');
require('dotenv').config();

const membersRoutes = require('./routes/members');
const dataRoutes = require('./routes/data');
const billsRoutes = require('./routes/bills');
const paymentsRoutes = require('./routes/payments');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.use('/api/members', membersRoutes);
app.use('/api/data', dataRoutes);
app.use('/api/bills', billsRoutes);
app.use('/api/payments', paymentsRoutes);

app.get('/', (req, res) => {
  res.send('Society Billing API is running.');
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
