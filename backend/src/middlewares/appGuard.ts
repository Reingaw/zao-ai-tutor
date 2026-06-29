import express from "express";

// Crie este middleware antes das suas rotas
export const appGuard = (
  req: express.Request,
  res: express.Response,
  next: express.NextFunction,
) => {
  // Pega a chave que o aplicativo enviou
  const clientKey = req.headers["x-api-key"];

  // A sua chave secreta (que deve ficar no seu arquivo .env no servidor)
  const serverKey = "ZAO_TUTOR_MOBILE_SECRET_2026";

  if (clientKey === serverKey) {
    next(); // Chave correta, pode passar!
  } else {
    res
      .status(401)
      .json({ error: "Acesso não autorizado. Chave do aplicativo inválida." });
  }
};
