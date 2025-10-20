const express = require("express");
const router = express.Router();
const db = require("../config/db");

// Récupérer tous les utilisateurs
router.get("/", async (req, res) => {
  try {
    const result = await db.query("SELECT id, nom, email, role, date_inscription FROM users ORDER BY date_inscription DESC");
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur lors de la récupération des utilisateurs" });
  }
});

router.delete('/:id', async (req, res) => {
    const userId = req.params.id;
    try {
      await db.query('DELETE FROM users WHERE id = $1', [userId]);
      res.json({ message: "Utilisateur supprimé avec succès" });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Erreur lors de la suppression de l'utilisateur" });
    }
  });
  
  router.get('/search', async (req, res) => {
    const search = req.query.q;
    try {
      const result = await db.query(
        "SELECT * FROM users WHERE LOWER(nom) LIKE LOWER($1) OR LOWER(email) LIKE LOWER($1)",
        [`%${search}%`]
      );
      res.json(result.rows);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Erreur lors de la recherche" });
    }
  });
  
module.exports = router;
