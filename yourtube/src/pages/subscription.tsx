import React from "react";
import axiosInstance from "@/lib/axiosinstance";
import { useUser } from "@/lib/AuthContext";

declare global {
  interface Window {
    Razorpay: any;
  }
}

const Subscription = () => {
  const { user, login } = useUser();

  const handleUpgrade = async (
    amount: number,
    plan: string
  ) => {
    if (!user) {
      alert("Please login first");
      return;
    }

    try {
      const { data } = await axiosInstance.post(
        "/payment/create-order",
        {
          amount,
        }
      );
      console.log(process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID);
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,

        amount: data.amount,

        currency: data.currency,

        name: "YourTube",

        description: `${plan} Subscription`,

        order_id: data.id,

       handler: async function () {
  const res = await axiosInstance.patch(
    `/user/upgrade/${user._id}`,
    {
      plan,
    }
  );

  if (res.data.success) {
    login({
      ...user,
      plan,
    });

    alert(`Congratulations! Your plan has been upgraded to ${plan}.`);
  }
},

        prefill: {
          name: user.name,
          email: user.email,
        },

        theme: {
          color: "#ff0000",
        },
      };

      const razorpay = new window.Razorpay(options);

      razorpay.open();

    } catch (error) {
      console.log(error);
      alert("Payment Failed");
    }
  };

  return (<div className="max-w-7xl mx-auto p-8">

  <h1 className="text-4xl font-bold mb-2">
    Subscription Plans
  </h1>

  <p className="text-muted-foreground mb-8">
    Current Plan :
    <span className="font-bold text-red-600 ml-2">
      {user?.plan || "Free"}
    </span>
  </p>

  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

    {/* Free */}
    <div className="border rounded-xl p-6 shadow-lg">
      <h2 className="text-2xl font-bold">
        Free
      </h2>

      <p className="text-4xl font-bold mt-4">
        ₹0
      </p>

      <ul className="mt-5 space-y-2 text-muted-foreground">
        <li>✔ Watch Videos</li>
        <li>✔ 1 Download / Day</li>
        <li>✔ Ads</li>
      </ul>

      <button
        disabled
        className="mt-8 w-full py-2 rounded bg-gray-400 text-white"
      >
        Current Plan
      </button>
    </div>

    {/* Bronze */}
    <div className="border rounded-xl p-6 shadow-lg">
      <h2 className="text-2xl font-bold">
        Bronze
      </h2>

      <p className="text-4xl font-bold mt-4">
        ₹99
      </p>

      <ul className="mt-5 space-y-2 text-muted-foreground">
        <li>✔ 10 Downloads</li>
        <li>✔ Fewer Ads</li>
        <li>✔ Premium Videos</li>
      </ul>

    <button
  onClick={async () => {
    const res = await axiosInstance.patch(
      `/user/upgrade/${user._id}`,
      {
        plan: "Bronze",
      }
    );

    if (res.data.success) {
      login({
        ...user,
        plan: "Bronze",
      });

      alert("Bronze Plan Activated Successfully!");
    }
  }}
  className="mt-8 w-full py-2 rounded bg-orange-500 text-white hover:bg-orange-600"
>
  Upgrade
</button>
    </div>
        {/* Silver */}
    <div className="border rounded-xl p-6 shadow-lg">
      <h2 className="text-2xl font-bold">
        Silver
      </h2>

      <p className="text-4xl font-bold mt-4">
        ₹199
      </p>

      <ul className="mt-5 space-y-2 text-muted-foreground">
        <li>✔ 30 Downloads</li>
        <li>✔ No Ads</li>
        <li>✔ Premium Videos</li>
      </ul>

   <button
  onClick={async () => {
    const res = await axiosInstance.patch(
      `/user/upgrade/${user._id}`,
      {
        plan: "Silver",
      }
    );

    if (res.data.success) {
      login({
        ...user,
        plan: "Silver",
      });

      alert("Silver Plan Activated Successfully!");
    }
  }}
  className="mt-8 w-full py-2 rounded bg-blue-500 text-white hover:bg-blue-600"
>
  Upgrade
</button>
    </div>

    {/* Gold */}
    <div className="border rounded-xl p-6 shadow-lg border-yellow-400">
      <h2 className="text-2xl font-bold">
        Gold ⭐
      </h2>

      <p className="text-4xl font-bold mt-4">
        ₹499
      </p>

      <ul className="mt-5 space-y-2 text-muted-foreground">
        <li>✔ Unlimited Downloads</li>
        <li>✔ Ad-Free Experience</li>
        <li>✔ Premium Videos</li>
        <li>✔ Early Access</li>
      </ul>

   <button
  onClick={async () => {
    const res = await axiosInstance.patch(
      `/user/upgrade/${user._id}`,
      {
        plan: "Gold",
      }
    );

    if (res.data.success) {
      login({
        ...user,
        plan: "Gold",
      });

      alert("Gold Plan Activated Successfully!");
    }
  }}
  className="mt-8 w-full py-2 rounded bg-yellow-500 text-white hover:bg-yellow-600"
>
  Upgrade
</button>
    </div>

  </div>
</div>
  );
};

export default Subscription;