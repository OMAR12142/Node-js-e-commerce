import cartModel from "../models/cart.js";
import productModel from "../models/product.js";

const addToCart = async (req, res) => {
    try {
        let { productId, quantity } = req.body;
        quantity = quantity || 1;
        const productExists = await productModel.findById(productId);
        if (!productExists) {
            return res.status(404).json({ message: "Product not found" });
        }
        let cart = await cartModel.findOne({ user: req.id });

        if (!cart) {
            cart = await cartModel.create({
                user: req.id,
                items: [{ product: productId, quantity }],
            });
            return res.status(200).json({ message: "Cart created", cart });
        }

        const itemIndex = cart.items.findIndex(
            (item) => item.product.toString() === productId
        );

        if (itemIndex > -1) {
            cart.items[itemIndex].quantity += quantity;
        } else {
            cart.items.push({ product: productId, quantity });
        }
        await cart.save();
        res.status(200).json({ message: "Cart updated", cart });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


const getCart = async (req, res) => {
    try {
        const cart = await cartModel
            .findOne({ user: req.id })
            .populate("items.product", "name price image");

        if (!cart) {
            return res.status(404).json({ message: "Cart is empty" });
        }

        res.status(200).json(cart);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


const deleteFromCart = async (req, res) => {
    try {
        let cart = await cartModel.findOne({ user: req.id });
        if (!cart) {
            return res.status(404).json({ message: "Cart not found" });
        }
        const product = req.body;
        if(!product){
            return res.status(400).json({message:"please provide productId and quantity"})
        }
        const { productId, quantity } = product;

        const itemIndex = cart.items.findIndex(
            (item) => item.product.toString() === productId
        );
        if (itemIndex > -1) {
            cart.items[itemIndex].quantity -= quantity;
            if (cart.items[itemIndex].quantity <= 0) {
                cart.items.splice(itemIndex, 1);
            }
        } else {
            return res.status(404).json({ message: "Product not found in cart" });
        }
        await cart.save();
        res.status(200).json({ message: "Cart updated", cart });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};





export { addToCart, getCart, deleteFromCart };
