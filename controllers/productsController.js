import productModel from "../models/product.js"
import cloudinary from "cloudinary";

const getAllProducts = async (req, res) => {
    try {
        const { skip, limit } = req.query;
        let query = productModel.find().populate("seller", "firstname lastname");
        if (skip) {
            query = query.skip(Number(skip));
        }
        if (limit) {
            query = query.limit(Number(limit));
        }

        const products = await query;
        if (products.length === 0) {
            return res.status(400).json({ message: "no products found" });
        }
        res.status(200).json({
            message: "Products retrieved successfully",
            products,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};




const createProduct = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: "Please upload an image" });
        }
        const fileStr = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;
        const result = await cloudinary.uploader.upload(fileStr, {
            folder: "products",
        });
        const product = await productModel.create({
            name: req.body.name,
            description: req.body.description,
            price: req.body.price,
            stock: req.body.stock,
            image: {
                public_id: result.public_id,
                url: result.secure_url,
            },
            seller: req.id,
        });

        return res.status(200).json({
            message: "Product created successfully ",
            product,
        });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

const updateProduct = async (req, res) => {
    const { id } = req.params;
    const productData = req.body;

    try {
        const productInDb = await productModel.findById(id);
        if (!productInDb) {
            return res.status(404).json({ message: "Product not found" });
        }

        let result;
        if (req.file) {
            const fileStr = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;
            result = await cloudinary.uploader.upload(fileStr, { folder: "products" });

            productData.image = {
                public_id: result.public_id,
                url: result.secure_url,
            };
        }

        const updatedProduct = await productModel.findByIdAndUpdate(id, productData, {
            new: true,
            runValidators: true,
        });

        return res.status(200).json({
            message: "Product updated successfully 🚀",
            product: updatedProduct,
        });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};


const deleteProduct = async (req, res) => {
    const { id } = req.params
    try {
        const product = await productModel.findById(id)
        if (!product) {
            return res.status(400).json({ message: "product not found" })
        }
        await productModel.deleteOne(product)
        res.status(200).json({ message: "product deleted successfully" })
    } catch {

    }
}


const searchForProduct = async (req, res) => {
    const { productName } = req.query
    if (!productName) {
        return res.status(400).json({ message: "no product provided" })
    }
    const product = await productModel.find({ name: { $regex: productName, $options: "i" } })
    if (!product || product.length == 0) {
        return res.status(400).json({ message: "no product founded" })
    }
    res.status(200).json({ data: product })
}


const getProductById = async (req, res) => {
    try {
    const { id } = req.params;
    const product = await productModel.findById(id)
    if(!product){
        return res.status(400).json({message:"product not found"})
    }
    res.status(200).json({product})
    }catch(error){
        return res.status(400).json({error})
    }
}




export { getAllProducts, createProduct, updateProduct, deleteProduct, searchForProduct ,getProductById }