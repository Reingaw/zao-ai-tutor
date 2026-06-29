import express from "express";
import cors from "cors";
import routes from "./routes/routes.js";
import { corsOptions } from "./config/origins.js";

const app = express();
app.use(express.json());
app.use(cors(corsOptions));
app.use(routes);

export default app;
