const express = require('express');
const router = express.Router();
const billController = require('../controllers/billController');

router.get('/outstanding/:flat_id', billController.getOutstandingByFlat);
router.post('/', billController.createBill);
router.get('/', billController.getAllBills);
router.get('/:id', billController.getBillById);
router.delete('/:id', billController.deleteBill);

module.exports = router;
