// ----------------------------Debut-----------------------------------
import React, { useEffect, useState } from "react";
import axios from "../../axios"
import { toast } from "react-toastify";
import { confirmAlert } from "react-confirm-alert";
import "./DashboardUser.css"
import { API_URL } from "../../config";

const DashboardUser = () => {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [user, setUser] = useState(null);
  const [commandes, setCommandes] = useState([]);
  // -----------------------------------------------
  const [filtreStatut, setFiltreStatut] = useState("tous");
  const [page, setPage] = useState(1);
  const commandesParPage = 5;
  // -----------------------------------------------
  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    setUser(storedUser);
  }, []);

  useEffect(() => {
    axios
      .get("/api/products")
      .then((res) => setProducts(Array.isArray(res.data) ? res.data : []))
      .catch((err) => toast.error("Erreur chargement produits", err));
  }, []);

  useEffect(() => {
    if (user?.id) {
      axios
        .get(`${API_URL}/api/orders/user/${user.id}`)
        .then((res) => setCommandes(res.data))
        .catch(() => toast.error("Erreur chargement commandes"));
    }
  }, [user]);
  // ------------------------------------
  const commandesFiltrées = commandes.filter((cmd) =>
    filtreStatut === "tous" ? true : cmd.statut === filtreStatut
  );

  const totalPages = Math.ceil(commandesFiltrées.length / commandesParPage);
  const commandesPaginees = commandesFiltrées.slice(
    (page - 1) * commandesParPage,
    page * commandesParPage
  );
  // ---------------------------------------

  const ajouterAuPanier = (produit) => {
    const existe = cart.find((item) => item.product_id === produit.id);
    const stockDisponible = produit.stock;

    const quantiteSouhaitee = existe ? existe.quantite + 1 : 1;

    if (quantiteSouhaitee > stockDisponible) {
      return toast.error("Stock insuffisant !");
    }

    if (existe) {
      const updated = cart.map((item) =>
        item.product_id === produit.id
          ? { ...item, quantite: item.quantite + 1 }
          : item
      );
      setCart(updated);
    } else {
      setCart([
        ...cart,
        {
          product_id: produit.id,
          nom: produit.nom,
          quantite: 1,
          prix_unitaire: produit.prix,
        },
      ]);
    }
  };

  const retirerDuPanier = (id) => {
    setCart(cart.filter((item) => item.product_id !== id));
  };

  const viderPanier = () => {
    setCart([]);
  };

  const changerQuantite = (id, valeur) => {
    const produit = products.find((p) => p.id === id);
    const nouvelleQuantite = parseInt(valeur, 10);

    if (isNaN(nouvelleQuantite) || nouvelleQuantite <= 0) {
      return;
    }

    if (nouvelleQuantite > produit.stock) {
      return toast.error("Stock insuffisant !");
    }

    const updated = cart.map((item) =>
      item.product_id === id ? { ...item, quantite: nouvelleQuantite } : item
    );

    setCart(updated);
  };

  const passerCommande = async () => {
    if (cart.length === 0) return toast.warn("Panier vide");

    const total = cart.reduce(
      (acc, item) => acc + item.quantite * item.prix_unitaire,
      0
    );

    try {
      await axios.post("/api/orders", {
        user_id: user.id,
        items: cart,
        total,
      });
      toast.success("Commande envoyée !");
      setCart([]);

      // Recharger les commandes après validation
      const res = await axios.get(
        `${API_URL}/api/orders/user/${user.id}`
      );
      setCommandes(res.data);
    } catch (err) {
      toast.error("Erreur lors de la commande");
      console.log(err);
    }
  };
  // ----------------Historique-------------------
  const CustomConfirmUI = ({ onConfirm, onCancel }) => {
    return (
      <div className="custom-ui-mobile">
        <h1>🗑 Supprimer la commande ?</h1>
        <p>Voulez-vous vraiment supprimer cette commande ?</p>
        <div className="btn-group-mobile">
          <button className="btn-cancel-mobile" onClick={onCancel}>
            Annuler
          </button>
          <button className="btn-confirm-mobile" onClick={onConfirm}>
            Oui
          </button>
        </div>
      </div>
    );
  };

  const supprimerCommande = (id) => {
    confirmAlert({
      customUI: ({ onClose }) => {
        return (
          <CustomConfirmUI
            onCancel={onClose}
            onConfirm={() => {
              axios
                .delete(`${API_URL}/api/orders/${id}`)
                .then(() => {
                  toast.success("Commande supprimée !");
                  setCommandes((prev) => prev.filter((cmd) => cmd.id !== id));
                })
                .catch(() => toast.error("Erreur lors de la suppression"));
              onClose();
            }}
          />
        );
      },
    });
  };

  return (
    <div style={{ padding: 20 }} className="bodyy">
      <h2  className="message">Bienvenue {user?.nom || "utilisateur"} 👋</h2>

      <h3 className="panier">🛒 Liste des produits</h3>
      <ul style={{ listStyle: "none", padding: 0 }}>
        {products.map((prod) => (
          <li
            key={prod.id}
            style={{
              display: "flex",
              alignItems: "center",
              marginBottom: 20,
              border: "1px solid #ccc",
              padding: 10,
              borderRadius: 8,
              background:"#d4edda"
            }}
          >
            <img
              src={`${API_URL}${prod.image_url}`}
              alt={prod.nom}
              style={{
                width: 60,
                height: 60,
                objectFit: "cover",
                marginRight: 10,
              }}
            />
            <div>
              <strong>{prod.nom}</strong> — {prod.prix}€
              <br  />
              Stocke Disponible : {prod.stock}
              <br />
              <button
                onClick={() => ajouterAuPanier(prod)}
                style={{ marginTop: 5 }} className="btnproduit"
              >
                Ajouter
              </button>
            </div>
          </li>
        ))}
      </ul>

      <hr />

      <h3 className="panier">🧾 Mon Panier</h3>
      {cart.length === 0 ? (
        <p className="textpanier">Panier vide</p>
      ) : (
        <>
          <ul className="listeUl">
            {cart.map((item) => (
              <li key={item.product_id} className="listeUl">
                {item.nom} —
                <input
                  type="number"
                  value={item.quantite}
                  onChange={(e) =>
                    changerQuantite(item.product_id, e.target.value)
                  }
                  min="1"
               
                />{" "}
                x {(item.prix_unitaire / 655).toFixed(2)} €
                <div className="containerBtnRetirer">   
                <button
                  onClick={() => retirerDuPanier(item.product_id)}
                  className="btnretirer"
                >
                  Retirer
                </button>
                </div>
              </li>
            ))}
          </ul>
          <p>
            <strong className="TotalPrix" style={{ marginLeft:"8rem",}}>Total : </strong>
            {(
              cart.reduce(
                (acc, item) => acc + item.quantite * item.prix_unitaire,
                0
              ) / 655
            ).toFixed(2)}{" "}
            €
          </p>
          <div className="containerbtnvalide">   
          <button onClick={passerCommande}className="btnvalidecommande">
            Valider la commande
          </button>
          </div>
          <button
            onClick={viderPanier} className="btnviderpanier"
          >
            🗑️ Vider le panier
          </button>
        </>
      )}

      <hr />

      <h3 className="mescommande"> Mes commandes passées</h3>
      
      <div style={{ padding: 20 }}>
        <h2 className="mescommande">📦 Mes Commandes</h2>

        <label htmlFor="filtre">Filtrer par statut :</label>
        <select className="select"
          id="filtre"
          onChange={(e) => setFiltreStatut(e.target.value)}
          value={filtreStatut}
          style={{ marginLeft: 10 }}
        >
          <option className="option" value="tous">Toutes</option>
          <option className="option" value="en attente">En attente</option>
          <option className="option" value="valide">Validée</option>
          <option className="option" value="rejete">Rejetée</option>
        </select>

        <ul style={{ padding: 0, marginTop: 20 }}>
          
          {commandesPaginees.map((cmd) => (
            <li
              key={cmd.id}
              style={{
                border: "1px solid #ccc",
                borderRadius: 8,
                padding: 10,
                marginBottom: 10,
                display: "flex",
                flexDirection: "column",
                gap: 5,
                fontSize: 14,
                backgroundColor: "#f9f9f9",
              }}
            >
              <strong>Commande #{cmd.id}</strong>
              <span>
                Statut :{" "}
                <span className={`badge ${cmd.statut.replace(" ", "-")}`}>
                  {cmd.statut}
                </span>
              </span>
              <span>
                Date : {new Date(cmd.date_commande).toLocaleDateString()}
              </span>
            </li>
          ))}
        </ul>

        <div style={{ marginTop: 10 }}>
          {Array.from({ length: totalPages }, (_, i) => (
            <button
              key={i}
              onClick={() => setPage(i + 1)}
              style={{
                padding: "5px 10px",
                margin: 2,
                backgroundColor: i + 1 === page ? "#007bff" : "#eee",
                color: i + 1 === page ? "#fff" : "#000",
                border: "none",
                borderRadius: 4,
              }}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>
      {/* -------------------------------------------- */}
      <div>
      

        <hr />

        <h2 className="mescommande">📜 Historique des commandes</h2>
        {commandes
          .filter((cmd) => cmd.statut !== "en attente")
          .map((cmd) => (
            <div key={cmd.id} style={{ marginBottom: "10px" }}>
              <strong>Commande #{cmd.id}</strong> — {cmd.total} CFA —{" "}
              {cmd.statut}
              <button
                onClick={() => supprimerCommande(cmd.id)}
                style={{
                  marginLeft: "21px",
                  backgroundColor: "rgb(7, 1, 32)",
                  color: "white",
                  border: "none",
                  padding: "5px 10px",
                  cursor: "pointer",
                  borderRadius: "5px",
                }}
              >
                Supprimer
              </button>
            </div>
          ))}
      </div>
    </div>
  );
};

export default DashboardUser;
