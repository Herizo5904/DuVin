const express = require("express");
const router = express.Router();
const client = require("../config/db");
const upload = require('../middlewares/upload');

// 🔹 GET — Récupérer tous les produits
router.get("/", async (req, res) => {
  try {
    const result = await client.query("SELECT * FROM products ORDER BY date_ajout DESC");
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur lors de la récupération des produits" });
  }
});

// 🔹 POST — Ajouter un produit (avec ou sans image)
router.post("/", upload.single("image"), async (req, res) => {
  const { nom, description, prix, type, stock } = req.body;
  const image_url = req.file ? `/uploads/${req.file.filename}` : null;

  if (!nom || !prix || !stock) {
    return res.status(400).json({ message: "Champs obligatoires manquants" });
  }

  try {
    await client.query(
      "INSERT INTO products (nom, description, prix, type, image_url, stock, date_ajout) VALUES ($1, $2, $3, $4, $5, $6, NOW())",
      [nom, description, prix, type, image_url, stock]
    );
    res.status(201).json({ message: "Produit ajouté avec image" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur lors de l'ajout du produit" });
  }
});

// 🔹 PUT — Modifier un produit (avec ou sans nouvelle image)
router.put("/:id", upload.single("image"), async (req, res) => {
  const { id } = req.params;
  const { nom, description, prix, type, stock } = req.body;
  const image_url = req.file ? `/uploads/${req.file.filename}` : null;

  try {
    let query;
    let values;

    if (image_url) {
      query = "UPDATE products SET nom=$1, description=$2, prix=$3, type=$4, image_url=$5, stock=$6 WHERE id=$7";
      values = [nom, description, prix, type, image_url, stock, id];
    } else {
      query = "UPDATE products SET nom=$1, description=$2, prix=$3, type=$4, stock=$5 WHERE id=$6";
      values = [nom, description, prix, type, stock, id];
    }

    await client.query(query, values);
    res.json({ message: "Produit modifié avec succès" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur lors de la modification du produit" });
  }
});

// 🔹 DELETE — Supprimer un produit
router.delete("/:id", async (req, res) => {
  const { id } = req.params;

  try {
    await client.query("DELETE FROM products WHERE id = $1", [id]);
    res.json({ message: "Produit supprimé avec succès" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur lors de la suppression du produit" });
  }
});

module.exports = router;
