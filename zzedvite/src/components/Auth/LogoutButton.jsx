import { useNavigate } from "react-router-dom";

import { toast } from "react-toastify";
import axios from "../../axios";

function LogoutButton() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await axios.post("/api/auth/logout", {}, { withCredentials: true });
      localStorage.removeItem("user");
      toast.success("Déconnexion réussie");
      navigate("/login");
    } catch (error) {
      toast.error("Erreur de déconnexion", error);
    }
  };

  return <button className="btnLogout" onClick={handleLogout}>Se déconnecter</button>;
}
export default LogoutButton;
