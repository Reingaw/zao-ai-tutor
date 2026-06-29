const allowedOrigins = ["http://localhost:5173", "https://www.wagnerzao.com/"];

export const corsOptions = {
  origin: (origin: string | undefined, callback: any) => {
    // Permite se a origem estiver na lista permitida
    // O "!origin" é importante: permite requisições mobile e Postman passarem pelo CORS
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Acesso negado pelo CORS"));
    }
  },
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization", "x-api-key"], // Liberamos nosso header secreto aqui!
};
