const swaggerJsDoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

// Options de configuration Swagger
const swaggerOptions = {
  swaggerDefinition: {
    openapi: '3.0.0',
    info: {
      title: 'API de Partage de Recettes de Cuisine',
      version: '1.0.0',
      description: 'API permettant aux utilisateurs de partager leurs recettes de cuisine',
      contact: {
        name: 'Support API',
        email: 'support@recettes.com'
      },
      servers: [
        {
          url: 'http://localhost:5000',
          description: 'Serveur de développement'
        }
      ]
    },
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      }
    },
    security: [
      {
        bearerAuth: []
      }
    ]
  },
  apis: ['./src/routes/*.js']
};

const swaggerDocs = swaggerJsDoc(swaggerOptions);

module.exports = {
  serve: swaggerUi.serve,
  setup: swaggerUi.setup(swaggerDocs)
};
