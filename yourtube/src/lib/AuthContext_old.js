import { onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";
import { useState } from "react";
import { createContext } from "react";
import { provider, auth } from "./firebase";
import axiosInstance from "./axiosinstance";
import { useEffect, useContext } from "react";

const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);

 const login = (userdata) => {
  setUser(userdata);

  localStorage.setItem("user", JSON.stringify(userdata));

  if (userdata.theme === "dark") {
    document.documentElement.classList.add("dark");
  } else {
    document.documentElement.classList.remove("dark");
  }
};
  const logout = async () => {
    setUser(null);
    localStorage.removeItem("user");
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Error during sign out:", error);
    }
  };
  const handlegooglesignin = async () => {
    try {
      const result = await signInWithPopup(auth, provider);
      const firebaseuser = result.user;
      const payload = {
        email: firebaseuser.email,
        name: firebaseuser.displayName,
        image: firebaseuser.photoURL || "https://github.com/shadcn.png",
      };
      const response = await axiosInstance.post("/user/login", payload);

if (response.data.otpRequired) {
  localStorage.setItem("otpUserId", response.data.userid);

  window.location.href = "/verify-otp";
  return;
}

login(response.data.result);
      
    } catch (error) {
      console.error(error);
    }
  };
  useEffect(() => {
const unsubcribe = onAuthStateChanged(auth, async (firebaseuser) => {
  if (firebaseuser) {

    if (window.location.pathname === "/verify-otp") {
      return;
    }

    try {
      const payload = {
        email: firebaseuser.email,
        name: firebaseuser.displayName,
        image: firebaseuser.photoURL || "https://github.com/shadcn.png",
      };

      const response = await axiosInstance.post("/user/login", payload);

      if (response.data.otpRequired) {
        localStorage.setItem("otpUserId", response.data.userid);
        window.location.href = "/verify-otp";
        return;
      }

      login(response.data.result);
    } catch (error) {
      console.error(error);
      logout();
    }
  }
});
    return () => unsubcribe();
  }, []);
  useEffect(() => {
  const unsubscribe = onAuthStateChanged(auth, (firebaseuser) => {
    if (!firebaseuser) {
      setUser(null);
      localStorage.removeItem("user");
    }
  });

  return () => unsubscribe();
}, []);

  return (
    <UserContext.Provider value={{ user, login, logout, handlegooglesignin }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => useContext(UserContext);
