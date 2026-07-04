require('dotenv').config();

// Configuration centralisée. Aucune valeur secrète n'est codée en dur :
// les identifiants et secrets proviennent exclusivement des variables
// d'environnement (voir .env.example).
module.exports = {
    capeApiUrl: process.env.CAPE_API_URL || 'https://capesandbox.com/apiv2/',
    rabbitMqUrl: process.env.RABBITMQ_URL || 'amqp://localhost',
    mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/dbacti',
    jwtSecret: process.env.JWT_SECRET,
    elasticSearchUrl: process.env.ELASTICSEARCH_URL || 'http://localhost:9200',
    serverPort: process.env.PORT || 4000,
    logLevel: process.env.LOG_LEVEL || 'info',
};
