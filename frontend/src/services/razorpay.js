let scriptPromise;

function loadCheckout() {
  if (window.Razorpay) return Promise.resolve();
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => {
        if (window.Razorpay) resolve();
        else reject(new Error("Could not load Razorpay checkout"));
      };
      script.onerror = () => {
        script.remove();
        reject(new Error("Could not load Razorpay checkout"));
      };
      document.head.appendChild(script);
    }).catch((error) => {
      scriptPromise = null;
      throw error;
    });
  }
  return scriptPromise;
}

export async function openRazorpay(options) {
  await loadCheckout();
  return new Promise((resolve) => {
    const checkout = new window.Razorpay({
      ...options,
      handler: resolve,
      modal: { ondismiss: () => resolve(null) },
    });
    checkout.open();
  });
}
