const express = require("express");
const bcrypt = require("bcryptjs");

const router = express.Router();
const client = require("../config/db");
router.post("/register", async (req, res) => {
  const { nom, email, mot_de_passe } = req.body;

  if (!nom || !email || !mot_de_passe) {
    return res.status(400).json({ message: "Tous les champs sont requis." });
  }

  try {
    // Vérifie si l'utilisateur existe déjà
    const checkUser = await client.query(
      "SELECT * FROM users WHERE email = $1",
      [email]
    );
    if (checkUser.rows.length > 0) {
      return res.status(400).json({ message: "Email déjà utilisé" });
    }

    // Hasher le mot de passe
    const hashedPassword = await bcrypt.hash(mot_de_passe, 10);

    // Insérer dans la base de données
    await client.query(
      "INSERT INTO users (nom, email, mot_de_passe) VALUES ($1, $2, $3)",
      [nom, email, hashedPassword]
    );

    res.status(201).json({ message: "Inscription réussie" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

// CONNEXION
router.post("/login", async (req, res) => {
  const { email, mot_de_passe } = req.body;

  try {
    const result = await client.query("SELECT * FROM users WHERE email = $1", [
      email,
    ]);

    const user = result.rows[0];

    if (!user) {
      return res.status(400).json({ message: "Email incorrect" });
    }

    // Vérifie le mot de passe
    const isMatch = await bcrypt.compare(mot_de_passe, user.mot_de_passe);
    if (!isMatch) {
      return res.status(400).json({ message: "Mot de passe incorrect" });
    }

    // Stocke dans la session
    req.session.user = {
      id: user.id,
      nom: user.nom,
      email: user.email,
      role: user.role,
    };

    res.json({ message: "Connexion réussie", user: req.session.user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

router.post("/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) return res.status(500).json({ message: "Erreur de déconnexion" });
    res.clearCookie("connect.sid"); // nom par défaut du cookie de session
    res.json({ message: "Déconnecté avec succès" });
  });
});

router.get("/me", (req, res) => {
  if (req.session.user) {
    res.json(req.session.user);
  } else {
    res.status(401).json({ message: "Non connecté" });
  }
});

module.exports = router;
