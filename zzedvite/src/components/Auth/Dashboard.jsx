import React from "react";
import DashboardAdmin from "./DashboardAdmin";
import DashboardUser from "./DashboardUser";
import LogoutButton from "./LogoutButton";
// import "./admin.css"
export default function Dashboard() {
  
  const user = JSON.parse(localStorage.getItem("user"));

  if (!user) {
    return <p>Non connecté</p>;
  }
  if (!user) return <div>Chargement...</div>;

  return (
    <div>
      {user.role === 'admin' ? <DashboardAdmin /> : <DashboardUser />}
      <LogoutButton />
    </div>
  );
}
