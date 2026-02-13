const express = require("express");
const cors = require("cors");
const app = express();
require("dotenv").config();

const apisRoutes = require("./routes/apis");

app.use(cors()); // permite o frontend React acessar
app.use(express.json());

// rotas
app.use("/apis", apisRoutes);

app.get("/", (req, res) => {
  res.json({ message: "API Watch backend rodando!" });
});

app.listen(process.env.PORT, () => {
  console.log(`Servidor rodando na porta ${process.env.PORT}`);
});
