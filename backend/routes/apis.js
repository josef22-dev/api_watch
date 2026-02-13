const express = require("express");
const router = express.Router();
const pool = require("../db");
const axios = require("axios");

// GET /apis → lista todas as APIs com status e último log
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT a.id, a.name, a.url,
        l.status, l.response_time_ms, l.checked_at
      FROM apis a
      LEFT JOIN (
        SELECT DISTINCT ON (api_id) *
        FROM api_logs
        ORDER BY api_id, checked_at DESC
      ) l ON a.id = l.api_id
      ORDER BY a.id;
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /apis → adiciona uma nova API e faz primeira checagem
router.post("/", async (req, res) => {
  const { name, url } = req.body;
  try {
    const insertApi = await pool.query(
      "INSERT INTO apis (name, url) VALUES ($1, $2) RETURNING *",
      [name, url]
    );
    const api = insertApi.rows[0];

    // Primeira checagem da API
    try {
      const start = Date.now();
      await axios.get(url);
      const responseTime = Date.now() - start;

      await pool.query(
        "INSERT INTO api_logs (api_id, status, response_time_ms) VALUES ($1, $2, $3)",
        [api.id, true, responseTime]
      );
    } catch {
      await pool.query(
        "INSERT INTO api_logs (api_id, status) VALUES ($1, $2)",
        [api.id, false]
      );
    }

    res.json(api);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
