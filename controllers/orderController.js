import cartModel from "../models/cart.js";
import orderModel from "../models/order.js";
import {
  createOrderOnPaymob,
  getAuthToken,
  getPaymentKey,
} from "./paymobController.js";

const createOrder = async (req, res) => {
  const { shippingAddress, paymentMethod } = req.body;
  if (!shippingAddress) {
    return res
      .status(400)
      .json({ message: "please enter your shipping address" });
  }

  const cart = await cartModel
    .findOne({ user: req.id })
    .populate("items.product");

  if (!cart || cart.items.length === 0) {
    return res.status(400).json({ message: "Cart is empty" });
  }
  let totalPrice = 0;
  const items = cart.items.map((item) => {
    totalPrice += item.product.price * item.quantity;
    return {
      product: item.product._id,
      quantity: item.quantity,
      price: item.product.price,
    };
  });

  // new order
  const order = await orderModel.create({
    user: req.id,
    items,
    totalPrice,
    shippingAddress,
    paymentMethod,
    status: paymentMethod === "cash" ? "pending_cash" : "pending_payment",
  });

  // cash
  if (paymentMethod === "cash") {
    await cartModel.findByIdAndDelete(cart._id);
    return res.json({ message: "order created cash on delievery", order });
  }

  // Paymob
  if (paymentMethod === "card") {
    const authToken = await getAuthToken();
    const paymobOrderId = await createOrderOnPaymob(
      authToken,
      totalPrice * 100,
      order._id
    );
    const paymentToken = await getPaymentKey(
      authToken,
      paymobOrderId,
      totalPrice * 100
    );

    const iframeURL = `https://accept.paymob.com/api/acceptance/iframes/${process.env.PAYMOB_IFRAME_ID}?payment_token=${paymentToken}`;
    return res.json({ message: "pay with Paymob", url: iframeURL  , order});
  }
};

const getAllOrders = async (req, res) => {
  const orders = await orderModel
    .find()
    .populate("items.product", "name price");
  if (!orders) {
    return res.status(404).json({ message: "no orders founded!" });
  }
  res.status(200).json({ message: "orders retrieved successfully", orders });
};

const getOrderById = async (req, res) => {
  const { id } = req.params;
  if (!id) {
    return res.status(404).json({ message: "order not founded!" });
  }
  const order = await orderModel
    .findById(id)
    .populate("user", "name email")
    .populate("items.product", "name price");
  res.status(200).json({ message: "order retrieved successfully", order });
};

export { createOrder, getAllOrders, getOrderById };
