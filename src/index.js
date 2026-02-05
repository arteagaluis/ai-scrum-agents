import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import morgan from "morgan";

dotenv.config();
const PORT = process.env.PORT || 4000;
const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

import preRefinementAgent from "./agents/preRefinement.js";
import businessToTechAgent from "./agents/businessToTech.js";

app.post("/agent/pre-refinement", preRefinementAgent);
app.post("/agent/business-to-tech", businessToTechAgent);





app.listen(PORT, () =>
  console.log(`🤖 AI Agents running on port ${PORT}`)
);
