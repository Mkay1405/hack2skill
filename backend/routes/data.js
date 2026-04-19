const express = require('express');
const router = express.Router();
const dataController = require('../controllers/dataController');

// GET
router.get('/societies', dataController.getSocieties);
router.get('/wings', dataController.getWings);
router.get('/flats', dataController.getFlats);
router.get('/billing_periods', dataController.getBillingPeriods);
router.get('/charge_categories', dataController.getChargeCategories);

// POST
router.post('/societies', dataController.createSociety);
router.post('/wings', dataController.createWing);
router.post('/flats', dataController.createFlat);
router.post('/billing_periods', dataController.createBillingPeriod);
router.post('/charge_categories', dataController.createChargeCategory);

// SINGLE GET
router.get('/societies/:id', dataController.getSocietyById);
router.get('/wings/:id', dataController.getWingById);
router.get('/flats/:id', dataController.getFlatById);
router.get('/billing_periods/:id', dataController.getPeriodById);
router.get('/charge_categories/:id', dataController.getChargeCategoryById);

// PUT
router.put('/societies/:id', dataController.updateSociety);
router.put('/wings/:id', dataController.updateWing);
router.put('/flats/:id', dataController.updateFlat);
router.put('/billing_periods/:id', dataController.updateBillingPeriod);
router.put('/charge_categories/:id', dataController.updateChargeCategory);

// DELETE
router.delete('/societies/:id', dataController.deleteSociety);
router.delete('/wings/:id', dataController.deleteWing);
router.delete('/flats/:id', dataController.deleteFlat);
router.delete('/billing_periods/:id', dataController.deleteBillingPeriod);
router.delete('/charge_categories/:id', dataController.deleteChargeCategory);

module.exports = router;
