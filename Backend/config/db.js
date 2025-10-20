const { Client } = require('pg');

const client = new Client({
    user: 'postgres', // ton utilisateur PostgreSQL
    host: 'localhost',
    database: 'vente_vin', // nom de ta base de données
    password: '123456789', // mot de passe si nécessaire
    port: 5432,
});

client.connect()
    .then(() => console.log("Connecté à la base de données PostgreSQL"))
    .catch(err => console.error('Erreur de connexion à la base de données', err.stack));

module.exports = client;
