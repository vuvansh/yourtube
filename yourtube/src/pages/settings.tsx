import React, { useState } from "react";
import { useUser } from "@/lib/AuthContext";
import axiosInstance from "@/lib/axiosinstance";

const Settings = () => {
  const { user, login } = useUser();

  const [theme, setTheme] = useState(
    user?.theme || "dark"
  );

  const handleSave = async () => {
    if (!user) return;

    try {
      const res = await axiosInstance.patch(
        `/user/theme/${user._id}`,
        {
          theme,
        }
      );

      if (res.data.success) {
        login({
          ...user,
          theme,
        });

        alert("Theme updated successfully!");
      }
    } catch (error) {
      console.log(error);

      alert("Unable to update theme");
    }
  };

  return (
    <div className="max-w-xl mx-auto mt-10 p-8 border rounded-xl shadow">

      <h1 className="text-3xl font-bold mb-8">
        ⚙ Settings
      </h1>

      <h2 className="text-xl font-semibold mb-4">
        Choose Theme
      </h2>

      <div className="space-y-4">

        <label className="flex items-center gap-3">

          <input
            type="radio"
            value="light"
            checked={theme === "light"}
            onChange={(e) => setTheme(e.target.value)}
          />

          Light Theme

        </label>

        <label className="flex items-center gap-3">

          <input
            type="radio"
            value="dark"
            checked={theme === "dark"}
            onChange={(e) => setTheme(e.target.value)}
          />

          Dark Theme

        </label>

      </div>

      <button
        onClick={handleSave}
        className="mt-8 bg-red-600 text-white px-6 py-2 rounded"
      >
        Save Changes
      </button>

    </div>
  );
};

export default Settings;