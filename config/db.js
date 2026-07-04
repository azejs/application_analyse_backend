const mongoose = require('mongoose');

require('dotenv').config();

// L'URL de connexion provient de la variable d'environnement MONGO_URI.
// La valeur locale par défaut ne sert qu'au développement.
const dbURL = process.env.MONGO_URI || 'mongodb://localhost:27017/dbacti';

// Connexion à MongoDB sans utiliser les options obsolètes et les callbacks
const connectDB = async () => {
    try {
        await mongoose.connect(dbURL);
        console.log('MongoDB Connection Succeeded.');
    } catch (err) {
        console.log('Error in DB connection : ' + err);
        process.exit(1); // Quitter le processus avec une erreur en cas de défaillance de connexion
    }
}

module.exports = connectDB; // Exporter la fonction de connexion
