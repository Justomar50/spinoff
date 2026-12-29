const express = require("express");
const cors = require("cors");

const logger = require("./middlewares/logger");
const { notFound, errorHandler } = require("./middlewares/errorHandler");
const listsRoutes = require("./routes/listsRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

// 1. Global Middlewares
app.use(cors());
app.use(express.json());
app.use(logger);

// 2. Routes
app.get("/", (req, res) => {
  res.status(200).json({
    message: "SpinOff API is running!",
    status: "OK",
  });
});

app.use("/api/lists", listsRoutes);

// 3. 404 & Global Error Handlers (MUST be after all routes!)
app.use(notFound);
app.use(errorHandler);

// 4. Start Server (when running locally; Vercel imports `app` directly)
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
}

module.exports = app;
