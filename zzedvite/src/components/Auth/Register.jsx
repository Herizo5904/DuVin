// src/pages/Register.js
import React, { useState } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import Carousel from "../Carousel";
import "./Register.css";
import axios from "../../axios";

function Register() {
  const [nom, setNom] = useState("");
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("/api/auth/register", {
        nom,
        email,
        mot_de_passe: motDePasse,
      },{withCredentials: true});
      console.log(res.data);

      toast.success("Inscription réussie 🎉");
      navigate("/login");
    } catch (err) {
      if (err.response) {
        toast.error(err.response.data.message);
      } else {
        toast.error("Erreur lors de l'inscription");
      }
    }
  };

  return (
    <>
      {" "}
      <Carousel />
      {/* Carousel au-dessus du formulaire */}
      <div className="register-container">
        <h2 className="titleCompte">Créer un compte</h2>
        <form onSubmit={handleRegister}>
          <input
            type="text"
            placeholder="Nom"
            value={nom}
            onChange={(e) => setNom(e.target.value)}
            required
          />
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
          <button className="btn-register" type="submit">
            S'inscrire
          </button>
        </form>
        <p style={{ textAlign: "center", marginTop: "10px" }}>
          Déjà un compte ? <a href="/login">Connectez-vous</a>
        </p>
      </div>
    </>
  );
}

export default Register;
