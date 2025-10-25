import express from "express";
import bodyParser from "body-parser";
import axios from "axios";
import dotenv from "dotenv";
import orderModel from "../models/order.js";
import cartModel from "../models/cart.js";

dotenv.config();
const app = express();


app.use(bodyParser.json());
const PAYMOB_API_KEY = process.env.PAYMOB_API_KEY;
const INTEGRATION_ID = process.env.PAYMOB_INTEGRATION_ID;
const IFRAME_ID = process.env.PAYMOB_IFRAME_ID;
const PAYMOB_API_URL = process.env.PAYMOB_API_URL;

async function getAuthToken() {
  const response = await axios.post(
    "https://accept.paymob.com/api/auth/tokens",
    {
      api_key: PAYMOB_API_KEY,
    }
  );
  return response.data.token;
}




async function createOrderOnPaymob(token, amountCents, myOrderId) {
  const response = await axios.post(
    "https://accept.paymob.com/api/ecommerce/orders",
    {
      auth_token: token,
      delivery_needed: "false",
      amount_cents: amountCents,
      currency: "EGP",
      merchant_order_id: myOrderId, 
      items: [],
    }
  );
  return response.data.id;
}



async function getPaymentKey(token, orderId, amountCents) {
  const response = await axios.post(
    "https://accept.paymob.com/api/acceptance/payment_keys",
    {
      auth_token: token,
      amount_cents: amountCents,
      expiration: 3600,
      order_id: orderId,
      billing_data: {
        apartment: "NA",
        email: "omarselema@test.com",
        floor: "NA",
        first_name: "omar",
        street: "hassanradwan",
        building: "NA",
        phone_number: "+201234567890",
        shipping_method: "NA",
        postal_code: "NA",
        city: "tanta",
        country: "EG",
        last_name: "selema",
        state: "NA",
      },
      currency: "EGP",
      integration_id: INTEGRATION_ID,
    }
  );
  return response.data.token;
}



const pay =  async (req, res) => {
  try {
    const { amount, myOrderId } = req.body; 
    const amountCents = amount * 100;

    const authToken = await getAuthToken();
    const orderId = await createOrder(authToken, amountCents, myOrderId);
    const paymentToken = await getPaymentKey(authToken, orderId, amountCents);

    const iframeURL = `https://accept.paymob.com/api/acceptance/iframes/${IFRAME_ID}?payment_token=${paymentToken}`;

    res.json({ url: iframeURL });
  } catch (err) {
    console.error(err.response?.data || err.message);
    res.status(500).json({ error: "Payment init failed" });
  }
};



const callback = async (req, res) => {
  try {
    const { obj } = req.body;

    const myOrderId = obj.merchant_order_id; 
    const success = obj.success;

    if (success) {
      const order = await orderModel.findByIdAndUpdate(
        myOrderId,
        { status: "paid" },
        { new: true }
      );

      if (order) {
        await cartModel.findOneAndDelete({ user: order.user });
      }
    } else {
      await orderModel.findByIdAndUpdate(myOrderId, { status: "failed" });
    }

    res.sendStatus(200);
  } catch (err) {
    console.error("Callback error:", err.message);
    res.status(500).json({ error: "Callback failed" });
  }
};




export {pay,callback , getAuthToken , getPaymentKey , createOrderOnPaymob}