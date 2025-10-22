const express = require('express');
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('./swagger.json'); 

const app = express();

// Middleware para JSON
app.use(express.json());

// Configurar Swagger UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Aqui van las rutas
// Ejemplo: app.use('/auth', authRoutes);


// Ruta de prueba
app.get('/', (req, res) => {
  res.json({ message: 'WasiQhatu API is running!' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
  console.log(`Swagger UI disponible en http://localhost:${PORT}/api-docs`);
});