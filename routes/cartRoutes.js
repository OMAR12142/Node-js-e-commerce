import express from "express"
import { addToCart, deleteFromCart, getCart } from "../controllers/cartController.js"
import { auth, restrictTo } from '../middleware/auth.js'

const router = express.Router()

router.post('/', auth, restrictTo('admin' , 'user'), addToCart)
router.get('/', auth, restrictTo('admin' , 'user') , getCart)
router.delete('/', auth, restrictTo('admin' , 'user') , deleteFromCart)

export default router