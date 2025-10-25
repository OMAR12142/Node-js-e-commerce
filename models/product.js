import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Product name is required"],
        trim: true,
        maxLength: [100, "Product name can't exceed 100 characters"],
    },
    description: {
        type: String,
        required: [true, "Please add a description"],
    },
    price: {
        type: Number,
        required: [true, "Please add a price"],
        maxLength: [8, "Price can't exceed 8 figures"],
    },
    stock: {
        type: Number,
        required: [true, "Please add stock"],
        maxLength: [5, "Stock can't exceed 99999"],
        default: 1,
    },
    image: {
        public_id: {
            type: String,
            required: true,
        },
        url: {
            type: String,
            required: true,
        },
    },
    seller: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
        required: true,
    }
}, { timestamps: true });

const productModel = mongoose.model("product", productSchema);

export default productModel;