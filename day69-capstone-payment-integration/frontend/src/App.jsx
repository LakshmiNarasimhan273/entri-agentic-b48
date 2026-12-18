import { useState } from "react";
import axios from "axios";

function App() {
  const [status, setStatus] = useState("");

  // Load Razorpay Checkout Script
  const loadScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";

      script.onload = () => resolve(true);

      script.onerror = () => resolve(false);

      document.body.appendChild(script);
    });
  };

  const handleBuyNow = async () => {
    setStatus("Loading payment...");

    const loaded = await loadScript();

    if(!loaded){
      setStatus("Unable to load Razorpay Checkout");
      return;
    }

    try{
        // Step1: Create order
        const response = await axios.post("http://localhost:5000/api/payment/create-order");

        const {order, key} = response.data;

        // Step2: Open Razorpay Checkout
        const options = {
          key: key,
          amount: order.amount,
          currency: order.currency,
          name: "MERN Course Store",
          description: "Complete MERN stack course",
          order_id: order.id,

          handler: async function (paymentResponse){
            // Step3: Verify payment
            const verifyResponse = await axios.post("http://localhost:5000/api/payment/verify-payment", paymentResponse);

            if(verifyResponse.data.success){
              setStatus("Payment Signature Verified Successfully");
            }
          },
          modal: {
            ondismiss: function(){
              setStatus("Payment window closed");
            }
          }
        };

        const paymentObject = new window.Razorpay(options);

        paymentObject.on("payment.failed", function () {
          setStatus("Payment failed");
        });

        paymentObject.open();

        setStatus("");

    }catch(err){
        setStatus("Unable to process payment");
    }

  };

  return (
    <div className="container mt-5">
      <h2 className="text-center mb-4">MERN Course Store</h2>

      <div className="row justify-content-center">
        <div className="col-md-5">
          <div className="card shadow">
            <div className="card-body text-center">
              <h3 className="card-title">Complete MERN Stack Course</h3>

              <p className="text-muted">
                Learn React, Node.js, Express and MongoDB.
              </p>

              <h2 className="text-primary">₹499</h2>

              <button className="btn btn-primary w-100" onClick={handleBuyNow}>
                Buy Now
              </button>

              {
                status && (
                  <div className="alert alert-info mt-3">{status}</div>
                )
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
