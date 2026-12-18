const razorpay = require("../config/razorpay");
const crypto = require("crypto"); // sha256

// Stode demo orders temp
const demoOrders = new Map();

// CREATE ORDER
const createOrder = async (req, res) => {
  try {
    const options = {
      amount: 49900,
      currency: "INR",
      receipt: "course_" + Date.now(),
    };

    const order = await razorpay.orders.create(options);

    demoOrders.set(order.id, order.amount);

    res.json({ order, key: process.env.RAZORPAY_KEY_ID });
  } catch (err) {
    res.status(500).json({ message: "Unable to create a order" });
  }
};

// VERIFY PAYMENT
const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      req.body;

    const amount = demoOrders.get(razorpay_order_id);

    if (!amount) {
      return res.status(400).json({ message: "Invalid or unknown order" });
    }

    // IMPORTANT: ENCRYPTING REQUEST FOR A SAFE PROCESSING
    const body = razorpay_order_id + "|" + razorpay_payment_id;

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest("hex");

    const signatureBuffer = Buffer.from(expectedSignature, "hex");

    const receivedBuffer = Buffer.from(razorpay_signature || "", "hex");

    const isValid =
      signatureBuffer.length === receivedBuffer.length &&
      crypto.timingSafeEqual(signatureBuffer, receivedBuffer);

    if (isValid) {
      res.json({ message: "Payment Signature Verified Successfully" });
    } else {
      res.status(400).json({ message: "Payment verification failed" });
    }
  } catch (err) {
    res
      .status(500)
      .json({ message: "Something went wrong during verification" });
  }
};

module.exports = { createOrder, verifyPayment };
