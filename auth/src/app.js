const express = require("express");
const mongoose = require("mongoose");
const config = require("./config");
const authMiddleware = require("./middlewares/authMiddleware");
const AuthController = require("./controllers/authController");
const startMetricsServer = require("./metrics");
const client = require("prom-client");

class App {
  constructor() {
    this.app = express();
    this.authController = new AuthController();
    this.connectDB();
    this.setMiddlewares();
    this.setRoutes();
  }

  async connectDB() {
    try {
      await mongoose.connect(config.mongoURI, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });
      console.log("MongoDB connected");
    } catch(error) {
      console.log("MongoDB connection error (auth service)", error)
    }
  }

  async disconnectDB() {
    await mongoose.disconnect();
    console.log("MongoDB disconnected");
  }

  setMiddlewares() {
    this.app.use(express.json());
    this.app.use(express.urlencoded({ extended: false }));
    this.setMetrics()
  }

  setMetrics() {

    // Latence
    const latencyHistogram = new client.Histogram({
      name: 'http_request_duration_seconds',
      help: 'La durée des requêtes HTTP en secondes',
      labelNames: ['method', 'route'],
      buckets: [1, 2, 3, 4]
    });

    // Traffic
    const requestCounter = new client.Counter({
      name: 'http_requests_total',
      help: 'Nombre total des requêtes HTTP',
      labelNames: ['method', 'route', 'status']
    });

    // Taux d'erreur
    const errorCounter = new client.Counter({
      name: 'http_requests_errors_total',
      help: 'Nombre total des requêtes HTTP avec erreur',
      labelNames: ['method', 'route']
    });

    // Middleware de collecte de métriques
    this.app.use((req, res, next) => {
        
      const end = latencyHistogram.startTimer();

      res.on('finish', () => {
        const latency = end();
        console.log(`Request completed: ${req.method} ${req.path} - ${latency} seconds`);
        
        // enregistrer la latence
        latencyHistogram.observe({ method: req.method, route: req.path }, latency);

        // Incrementer le nombre de requete pour le trafic
        requestCounter.inc({ method: req.method, route: req.path, status: res.statusCode });

        // Incrémenter le compteur des requêtes avec erreurs si le code status est supérieur
        // egal a 400
        if (res.statusCode >= 400) {
            errorCounter.inc({ method: req.method, route: req.path });
        }
        
      });

      next();
    });
  }

  setRoutes() {
    this.app.post("/login", (req, res) => {
      this.authController.login(req, res)
    });
    this.app.post("/register", (req, res) => {
      this.authController.register(req, res)
    });
    this.app.get("/dashboard", authMiddleware, (req, res) => {
      res.json({ message: "Welcome to dashboard" })
    });
  }

  start() {
    this.server = this.app.listen(3004, () => console.log("Server started on port 3004"));
    startMetricsServer()
  }

  async stop() {
    await mongoose.disconnect();
    this.server.close();
    console.log("Server stopped");
  }

}

module.exports = App;
