import axios from "../../axios";
import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { API_URL } from "../../config";

// import "./admin.css"
export default function ProduitsAdmin() {
  const [products, setProducts] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null);
  const [imageFile, setImageFile] = useState(null);

  const [form, setForm] = useState({
    nom: "",
    description: "",
    prix: "",
    type: "",
    image_url: "",
    stock: "",
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = () => {
    axios
      .get("/api/products", { withCredentials: true })
      .then((res) => setProducts(res.data))
      .catch((err) => console.error("Erreur chargement produits", err));
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    setImageFile(e.target.files[0]);
  };

  const handleEditClick = (prod) => {
    setEditingProduct(prod.id);
    setForm(prod);
    setImageFile(null); // Réinitialise le fichier
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append("nom", form.nom);
    formData.append("description", form.description);
    formData.append("prix", form.prix);
    formData.append("type", form.type);
    formData.append("stock", form.stock);
    if (imageFile) formData.append("image", imageFile);

    if (editingProduct) {
      axios
        .put(`${API_URL}/api/products/${editingProduct}`, formData, {
          withCredentials: true,
          headers: { "Content-Type": "multipart/form-data" },
        })
        .then(() => {
          fetchProducts();
          setEditingProduct(null);
          resetForm();
          // alert("Produit modifié !");
          toast.success("Produit modifié !");
        })
        .catch((err) =>
          // alert("Erreur (modif) : " + err.response?.data?.message)
          toast.info("Erreur (modif) : " + err.response?.data?.message)
        );
    } else {
      axios
        .post("/api/products", formData, {
          withCredentials: true,
          headers: { "Content-Type": "multipart/form-data" },
        })
        .then(() => {
          fetchProducts();
          resetForm();
          // alert("Produit ajouté avec image !");
          toast.success("Produit ajouté!");
        })
        .catch((err) =>
          // alert("Erreur (ajout) : " + err.response?.data?.message)
          toast.error("Erreur (ajout) : " + err.response?.data?.message)
        );
    }
  };

  const resetForm = () => {
    setForm({
      nom: "",
      description: "",
      prix: "",
      type: "",
      image_url: "",
      stock: "",
    });
    setImageFile(null);
  };

  // ----------------------------------------------------

  const handleDelete = async (id) => {
    toast.info(
      ({ closeToast }) => (
        <div>
          <p>Voulez-vous vraiment supprimer ce produit ?</p>
          <button
            onClick={async () => {
              axios
                .delete(`${API_URL}/api/products/${id}`, {
                  withCredentials: true,
                })
                .then(() => {
                  fetchProducts();

                  toast.success("Produit supprimé !");
                })
                .catch((err) =>
                  toast.error("Erreur : " + err.response?.data?.message)
                );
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

  // ---------------------------------------------------------
  return (
    <div>
      <div className="register-containerproduit">
        <h2 className="titleproduit">
          {editingProduct ? "Modifier un produit" : "Ajouter un produit"}
        </h2>
        <form onSubmit={handleSubmit}>
          <input
            name="nom"
            placeholder="Nom"
            value={form.nom}
            onChange={handleChange}
            required
          />
          <input
            name="description"
            placeholder="Description"
            value={form.description}
            onChange={handleChange}
          />
          <input
            name="prix"
            type="number"
            placeholder="Prix"
            value={form.prix}
            onChange={handleChange}
            required
          />
          <input
            name="type"
            placeholder="Type"
            value={form.type}
            onChange={handleChange}
          />
          <input
            name="stock"
            type="number"
            placeholder="Stock"
            value={form.stock}
            onChange={handleChange}
            required
          />

          <input type="file" onChange={handleFileChange} accept="image/*" />
          <button type="submit">
            {editingProduct ? "Modifier" : "Ajouter"}
          </button>
        </form>
      </div>

      <h2 className="titleproduit">Liste des produits</h2>
      <table>
        <thead>
          <tr>
            <th>Image</th>
            <th>Nom</th>
            <th>Description</th>
            <th>Prix</th>
            <th>Type</th>
            <th>Stock</th>
            <th>Date</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.map((prod) => (
            <tr key={prod.id}>
              <td>
                {prod.image_url && (
                  <img
                    src={`${API_URL}${prod.image_url}`}
                    alt="Produit"
                    width="60"
                    style={{ borderRadius: "8px" }}
                  />
                )}
              </td>
              <td>{prod.nom}</td>
              <td>{prod.description}</td>
              <td>{prod.prix} €</td>
              <td>{prod.type}</td>
              <td>{prod.stock}</td>
              <td>{new Date(prod.date_ajout).toLocaleDateString()}</td>
              <td>
                <button onClick={() => handleEditClick(prod)}>Modifier</button>
                <button onClick={() => handleDelete(prod.id)}>Supprimer</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
