import React, { useEffect, useState } from "react";
import axios from "axios";
import {toast} from "react-toastify"
import { API_URL } from "../../config";

export default function UtilisateursAdmin() {
  const [utilisateurs, setUtilisateurs] = useState([]);
  const [recherche, setRecherche] = useState("");

  useEffect(() => {
    chargerUtilisateurs();
  }, []);

  const chargerUtilisateurs = async () => {
    const res = await axios.get(`${API_URL}/api/users`);
    setUtilisateurs(res.data);
  };
  const supprimerUtilisateur = async (id) => {
    toast.info(
      ({ closeToast }) => (
        <div>
          <p>Confirmer la suppression de cet utilisateur ?</p>
          <button
            onClick={async () => {
              try {
                await axios.delete(`${API_URL}/api/users/${id}`);
                toast.success("Utilisateur supprimé avec succès !");
                chargerUtilisateurs();
              } catch (error) {
                toast.error("Erreur lors de la suppression.");
                console.log(error)
              }
              closeToast(); // Ferme la notif
            }}
          >
            Oui
          </button>
          <button onClick={closeToast}>Non</button>
        </div>
      ),
      {
        autoClose: false,
        closeOnClick: false,
        pauseOnHover: true,
      }
    );
  };

  const rechercherUtilisateur = async () => {
    const res = await axios.get(`${API_URL}/api/users/search?q=${recherche}`);
    setUtilisateurs(res.data);
  };

  return (
    <div>
      <h2>Gestion des utilisateurs</h2>
      <input
        type="text"
        placeholder="Rechercher par nom ou email"
        value={recherche}
        onChange={(e) => setRecherche(e.target.value)}
      />
      <button onClick={rechercherUtilisateur}>Rechercher</button>

      <table>
        <thead>
          <tr>
            <th>Nom</th>
            <th>Email</th>
            <th>Rôle</th>
            <th>Date d’inscription</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {utilisateurs.map((u) => (
            <tr key={u.id}>
              <td>{u.nom}</td>
              <td>{u.email}</td>
              <td>{u.role}</td>
              <td>{new Date(u.date_inscription).toLocaleDateString()}</td>
              <td>
                <button onClick={() => supprimerUtilisateur(u.id)}>Supprimer</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
