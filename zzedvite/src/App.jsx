// import React, { useEffect, useState } from "react";
import { Route, Routes } from "react-router-dom";
import "./App.css";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "react-confirm-alert/src/react-confirm-alert.css";

import { useEffect, useState } from "react";
import Login from "./components/Auth/Login";
import Dashboard from "./components/Auth/Dashboard";
import Register from "./components/Auth/Register";
import ProduitsAdmin from "./components/Auth/ProduitsAdmin";
import CommandesAdmin from "./components/Auth/CommandesAdmin";
import UtilisateursAdmin from "./components/Auth/UtilisateursAdmin";

function App() {
  const [isLoading, setIloading] = useState(true);

  // -----------------------------
  useEffect(() => {
    setTimeout(() => {
      setIloading(false);
    }, 3000);
  }, []);
  if (isLoading) {
    return (
      <div
        className="loading"
      >
        <img
          className="loadingimg"
          src="../src/assets/90-ring-with-bg-black-36.svg"
          alt="img"
        />
      </div>
    );
  }
  return (
    <>
      {" "}
      <ToastContainer />
      <Routes>
        <Route path="/" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/admin/produits" element={<ProduitsAdmin />} />
        <Route path="/admin/commandes" element={<CommandesAdmin />} />
        <Route path="/admin/utilisateurs" element={<UtilisateursAdmin />} />
      </Routes>
    </>
  );
}

export default App;
