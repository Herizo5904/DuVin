import React from "react";
import { useNavigate } from "react-router-dom";

export default function DashboardAdmin() {
  const navigate = useNavigate();

  return (
    <div className="dashboard-admin">
      <h2 className="titleCompteAdm">Dashboard Admin</h2>
      <button onClick={() => navigate("/admin/produits")}>
        Gérer les produits
      </button>
      <button onClick={() => navigate("/admin/commandes")}>
        Gérer les commandes
      </button>
      <button onClick={() => navigate("/admin/utilisateurs")}>
        Gérer les utilisateurs
      </button>
    </div>
  );
}
