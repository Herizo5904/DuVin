const express = require("express");
const router = express.Router();
const db = require("../config/db");

// 🔹 Créer une commande
router.post("/", async (req, res) => {
  const { user_id, items, total } = req.body;
  console.log("📦 Donnée reçue dans le body :", req.body);
  try {
    const orderResult = await db.query(
      "INSERT INTO orders (user_id, total, statut, date_commande) VALUES ($1, $2, 'en attente', NOW()) RETURNING id",
      [user_id, total]
    );
    const orderId = orderResult.rows[0].id;

    for (const item of items) {
      const { product_id, quantite, prix_unitaire } = item;
      await db.query(
        "INSERT INTO order_items (order_id, product_id, quantite, prix_unitaire) VALUES ($1, $2, $3, $4)",
        [orderId, product_id, quantite, prix_unitaire]
      );
    }

    res.status(201).json({ message: "Commande créée", orderId });
    console.log("📦 Donnée reçue dans le body :", req.body);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur lors de la création de commande" });
  }
});

// 🔹 Lister les commandes
router.get("/", async (req, res) => {
  try {
    const result = await db.query(
      "SELECT * FROM orders ORDER BY date_commande DESC"
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ message: "Erreur lors de la récupération des commandes" });
  }
});

// -----------------------------------------
// Liste de toutes les commandes
router.get("/liste", async (req, res) => {
  try {
    const result = await db.query(`
      SELECT o.*, u.email 
      FROM orders o
      JOIN users u ON o.user_id = u.id
      ORDER BY o.date_commande DESC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error("Erreur lors de la récupération des commandes", err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});
// -----------------------------------------
// Mettre à jour le statut d'une commande
router.put("/:id/statut", async (req, res) => {
  const { id } = req.params;
  const { statut } = req.body;

  console.log("🟡 Modification du statut de la commande :", id, "vers", statut);

  try {
    if (statut === "valide") {
      // 🔍 On récupère les produits et quantités commandés
      const produitsCommande = await db.query(
        "SELECT product_id, quantite FROM order_items WHERE order_id = $1",
        [id]
      );

      // ✅ Vérification des stocks avant validation
      for (const produit of produitsCommande.rows) {
        const stockActuel = await db.query(
          "SELECT stock FROM products WHERE id = $1",
          [produit.product_id]
        );

        if (stockActuel.rows.length === 0) {
          return res
            .status(404)
            .json({ error: `Produit ${produit.product_id} non trouvé` });
        }

        const stockDisponible = stockActuel.rows[0].stock;

        if (stockDisponible < produit.quantite) {
          return res.status(400).json({
            error: `Stock insuffisant pour le produit ${produit.product_id} (stock actuel : ${stockDisponible}, demandé : ${produit.quantite})`,
          });
        }
      }

      // ✅ Tous les stocks sont suffisants, on peut faire la réduction
      for (const produit of produitsCommande.rows) {
        await db.query("UPDATE products SET stock = stock - $1 WHERE id = $2", [
          produit.quantite,
          produit.product_id,
        ]);
        console.log(
          `✅ Stock réduit pour le produit ${produit.product_id} de -${produit.quantite}`
        );
      }
    }

    // ✅ Mise à jour du statut de la commande
    const result = await db.query(
      "UPDATE orders SET statut = $1 WHERE id = $2 RETURNING *",
      [statut, id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Commande non trouvée" });
    }

    res.json({ message: "Statut mis à jour", commande: result.rows[0] });
  } catch (err) {
    console.error("❌ Erreur maj statut :", err.message);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

// ---------------------------------
// Détails d'une commande
router.get("/:id/details", async (req, res) => {
  const { id } = req.params;

  try {
    const result = await db.query(
      `SELECT oi.*, p.nom AS nom_produit, p.image_url
   FROM order_items oi
   JOIN products p ON oi.product_id = p.id
   WHERE oi.order_id = $1`,
      [id]
    );

    res.json(result.rows);
  } catch (err) {
    console.error("Erreur détails commande :", err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});
//Commande par utilisateur 
router.get("/user/:id", async (req, res) => {
  const userId = req.params.id;
  try {
    const commandes = await db.query(
      "SELECT * FROM orders WHERE user_id = $1 ORDER BY date_commande DESC",
      [userId]
    );
    res.json(commandes.rows);
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
}); 
// 🔴 Supprimer une commande (historique)
router.delete("/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const commandeExist = await db.query("SELECT * FROM orders WHERE id = $1", [id]);

    if (commandeExist.rows.length === 0) {
      return res.status(404).json({ error: "Commande introuvable" });
    }

    const statut = commandeExist.rows[0].statut;

    // ❗ Optionnel : ne supprimer que les commandes non "en attente"
    if (statut === "en attente") {
      return res.status(400).json({ error: "Impossible de supprimer une commande en attente" });
    }

    await db.query("DELETE FROM order_items WHERE order_id = $1", [id]);
    await db.query("DELETE FROM orders WHERE id = $1", [id]);

    res.json({ message: "Commande supprimée avec succès" });
  } catch (err) {
    console.error("❌ Erreur suppression commande :", err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});


module.exports = router;
