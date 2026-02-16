const express = require("express");
const client = require("prom-client");


const app = express();

// Exposer le point de terminaison /metrics pour permettre a Prometheus
// de scruter les metriques
app.get("/metrics", async (req, res) => {
  res.set("Content-Type", client.register.contentType);
  return res.send(await client.register.metrics());
});

module.exports = function startMetricsServer() {
  // Collecte des metriques standards comme l'utilisation du CPU et la memoire
  client.collectDefaultMetrics();

  // Lancer le serveur des metriques
  app.listen(9100, () => {
    console.log("Metrics server started at http://localhost:9100");
  });
};




