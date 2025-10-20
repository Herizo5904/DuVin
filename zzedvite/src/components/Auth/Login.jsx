// src/pages/Login.js
import React, { useState } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import Carousel from "../Carousel";
import "./Login.css"
import axios from "../../axios";

function Login() {
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await axios.post(
        "/api/auth/login",
        {
          email,
          mot_de_passe: motDePasse,
        },
        { withCredentials: true }
      );
      localStorage.setItem("user", JSON.stringify(res.data.user));
      toast.success("Connexion réussie 🎉");
      console.log(res.data.user); // Tu peux stocker dans le localStorage si besoin

      // Redirige vers page d'accueil ou dashboard
      navigate("/dashboard");
    } catch (err) {
      if (err.response) {
        toast.error(err.response.data.message);
      } else {
        toast.error("Erreur de connexion");
      }
    }
  };
  return (
   <>      <Carousel />   
    <div className="register-containers">
      <h2 className="titleCompte">Connexion</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="email"
          placeholder="Adresse email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Mot de passe"
          value={motDePasse}
          onChange={(e) => setMotDePasse(e.target.value)}
          required
        />
        <button type="submit">Se connecter</button>
      </form>
      <p style={{ textAlign: "center", marginTop: "10px", color:"black" }}>
          Déjà un compte ? <a href="/">Inscrivez-vous</a>
        </p>
    </div>
    </>
 
  );
}

export default Login;
