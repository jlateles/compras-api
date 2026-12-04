const { Router } = require('express');
const authenticate = require('../middlewares/auth');
const authController = require('../controllers/authController');
const productController = require('../controllers/productController');
const purchaseController = require('../controllers/purchaseController');

const router = Router();

router.get('/health', (req, res) => res.json({ status: 'ok', uptime: process.uptime() }));

// Públicas
router.post('/auth/register', authController.register);
router.post('/auth/login', authController.login);

// Produtos (exigem token)
router.get('/products', authenticate, productController.list);
router.get('/products/:id', authenticate, productController.getById);

// Compras (exigem token)
router.post('/purchases', authenticate, purchaseController.create);
router.get('/purchases', authenticate, purchaseController.list);
router.get('/purchases/:id', authenticate, purchaseController.getById);

module.exports = router;
