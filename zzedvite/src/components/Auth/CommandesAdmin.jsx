import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import Modal from "react-modal";
import axios from "../../axios";
import { API_URL } from "../../config";

Modal.setAppElement("#root");

const CommandesAdmin = () => {
  const [commandes, setCommandes] = useState([]);
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [detailsCommande, setDetailsCommande] = useState([]);
  const [commandeActive, setCommandeActive] = useState(null); // 👈 pour stocker la commande en cours

  const chargerCommandes = async () => {
    try {
      const res = await axios.get("/api/orders/liste");
      setCommandes(res.data);
    } catch (error) {
      toast.error("Erreur lors du chargement des commandes");
      console.log(error);
    }
  };

  useEffect(() => {
    chargerCommandes();
  }, []);

  const voirDetailsCommande = async (commandeId) => {
    try {
      const res = await axios.get(
        `${API_URL}/api/orders/${commandeId}/details`
      );
      const commande = commandes.find((c) => c.id === commandeId); // 👈 on récupère la commande sélectionnée
      setCommandeActive(commande);
      setDetailsCommande(res.data);
      setModalIsOpen(true);
    } catch (err) {
      toast.error("Erreur lors de la récupération des détails");
      console.log(err);
    }
  };

  const changerStatutCommande = async (commandeId, nouveauStatut) => {
    try {
      await axios.put(`${API_URL}/api/orders/${commandeId}/statut`, {
        statut: nouveauStatut,
      });
      console.log("🔁 Statut envoyé :", nouveauStatut);

      toast.success("Statut mis à jour !");
      chargerCommandes();
    } catch (error) {
      console.log(error);

      // 👇 Gère les erreurs renvoyées par le backend (ex: stock insuffisant)
      if (error.response && error.response.data && error.response.data.error) {
        toast.error(`❌ ${error.response.data.error}`);
      } else {
        toast.error("Erreur lors de la mise à jour du statut");
      }
    }
  };

  return (
    <div>
      <h2>🧾 Liste des Commandes</h2>
      {commandes.length === 0 ? (
        <p>Aucune commande trouvée.</p>
      ) : (
        <table
          border="1"
          cellPadding={8}
          style={{ borderCollapse: "collapse", width: "100%" }}
        >
          <thead>
            <tr>
              <th>ID</th>
              <th>Client</th>
              <th>Total</th>
              <th>Statut</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {commandes.map((commande) => (
              <tr key={commande.id}>
                <td>{commande.id}</td>
                <td>{commande.email}</td>
                <td>{commande.total} FCFA</td>
                <td>
                  <select
                    value={commande.statut}
                    onChange={(e) =>
                      changerStatutCommande(commande.id, e.target.value)
                    }
                  >
                    <option value="en attente">En attente</option>
                    <option value="valide">Valider</option>
                    <option value="rejete">Rejeter</option>
                  </select>
                </td>
                <td>
                  {commande.date_commande
                    ? new Date(commande.date_commande).toLocaleDateString()
                    : ""}
                </td>
                <td>
                  <button onClick={() => voirDetailsCommande(commande.id)}>
                    Voir détails
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* 🔍 MODALE DES DÉTAILS */}
      <Modal
        isOpen={modalIsOpen}
        onRequestClose={() => setModalIsOpen(false)}
        style={{
          content: {
            width: "400px",
            margin: "auto",
            borderRadius: "10px",
            padding: "20px",
          },
        }}
      >
        <h3>Détails de la commande</h3>

        {commandeActive && (
          <div style={{ marginBottom: "10px" }}>
            <p>
              <strong>Client :</strong> {commandeActive.email}
            </p>
            <p>
              <strong>Total :</strong> {commandeActive.total} FCFA
            </p>
            <p>
              <strong>Statut :</strong> {commandeActive.statut}
            </p>
          </div>
        )}

        <hr />

        <h4>Produits commandés :</h4>
        <ul>
          {detailsCommande.length > 0 ? (
            detailsCommande.map((item, index) => (
              <li key={index}>
                {item.nom_produit} — {item.quantite} x {item.prix_unitaire} FCFA
              </li>
            ))
          ) : (
            <p>Aucun produit dans cette commande.</p>
          )}
        </ul>

        <button
          onClick={() => setModalIsOpen(false)}
          style={{ marginTop: "20px" }}
        >
          Fermer
        </button>
      </Modal>
    </div>
  );
};

export default CommandesAdmin;
