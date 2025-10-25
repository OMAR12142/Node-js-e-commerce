import express from 'express'
import { deleteUserById, getAllUsers, getUserById, updateUserById } from '../controllers/usersController.js'
import { auth, restrictTo } from '../middleware/auth.js'
const router = express.Router()

router.put('/:id',auth , restrictTo('admin','user') , updateUserById)
router.get('/', auth , restrictTo('admin'), getAllUsers)
router.get('/:id', auth, restrictTo('admin') ,getUserById)
router.delete('/:id', auth , restrictTo('admin'), deleteUserById)

export default router