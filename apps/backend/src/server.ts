import dotenv from "dotenv";
dotenv.config({ override: true });

import app from "./app";


console.log("PORT env:", process.env.PORT);
const PORT = process.env.PORT || 3000;


app.listen(PORT, () => {
  console.log(`Back-end listening on port ${PORT}`);
});