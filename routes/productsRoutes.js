import express from "express";
import { createProduct, deleteProduct, getAllProducts, getProductById, searchForProduct, updateProduct } from "../controllers/productsController.js";
import { auth, restrictTo } from '../middleware/auth.js'
import upload from "../middleware/multer.js";

const router = express.Router()
router.get('/', getAllProducts)
router.get('/:id', getProductById)
router.get('/search',searchForProduct)
router.post('/', auth, restrictTo('seller'), upload.single("image"), createProduct)
router.put('/:id', auth, restrictTo('seller'), upload.single("image"), updateProduct)
router.delete('/:id', auth, restrictTo('seller','admin'), deleteProduct)



export default router