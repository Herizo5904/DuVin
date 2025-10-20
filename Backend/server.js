const express = require("express");
const app = express();
const cors = require("cors");
const session = require("express-session");
const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const orderRoutes = require("./routes/orderRoutes");
const userRoutes = require("./routes/userRoutes");
// Middleware
app.use(
  cors({
    origin: ["http://localhost:5173", "http://192.168.43.27:5173"],

    credentials: true, // autorise l'envoi de cookies ou headers d'authentification
  })
);
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", req.headers.origin);
  res.header("Access-Control-Allow-Credentials", "true");
  res.header("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  next();
});
app.use(express.json());

app.use(
  session({
    secret: "vin-secret",
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false },
  })
);
app.use("/uploads", express.static("uploads"));
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/users", userRoutes);


// Lancer le serveur
app.listen(5000, '0.0.0.0', () => {
  console.log("Serveur démarré sur le port 5000");
});
