import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import mongoose from 'mongoose'
import usersRoutes from './routes/usersRoutes.js'
import productsRoutes from './routes/productsRoutes.js'
import cartRoutes from './routes/cartRoutes.js'
import orderRoutes from './routes/orderRoutes.js'
import { changePassword, forgetPassword, login, postUser, resetPassword } from './controllers/usersController.js'
import paymobRoutes from "./routes/paymobRoutes.js";
dotenv.config()

const app = express()
app.use(express.json())

const port = 3000
app.listen(port, () => {
    console.log(`server started successfully on port ${port}`);
})

app.use(cors({
    origin: '*'
}))


mongoose.connect('mongodb://localhost:27017/E-Commerce')
    .then(() => console.log('Connected to MongoDB'))
    .catch(err => console.error('Could not connect to MongoDB:', err));



//Routes
app.use('/users', usersRoutes)
app.use('/products', productsRoutes)
app.use('/cart', cartRoutes)
app.use('/cart', orderRoutes)

app.put('/changePassword', changePassword)
app.post('/register', postUser)
app.post('/login', login)
app.post('/forgetPassword', forgetPassword)
app.post("/resetPassword", resetPassword);

// paymob routes

app.use("/", paymobRoutes);
