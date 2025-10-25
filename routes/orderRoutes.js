import express from "express"
import { addToCart, deleteFromCart, getCart } from "../controllers/cartController.js"
import { auth, restrictTo } from '../middleware/auth.js'
import { createOrder, getAllOrders, getOrderById } from "../controllers/orderController.js"

const router = express.Router()

router.post('/order', auth , restrictTo('user') , createOrder)
router.get('/order', auth , restrictTo('seller','admin') , getAllOrders)
router.get('/order/:id', auth , getOrderById)

export default router