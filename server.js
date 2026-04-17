const express = require("express");
const professorRoutes = require("./routes/professor.routes");
const thesisRoutes = require("./routes/thesis.routes");

const PORT = 5000;
const api = express();

api.use(express.json());
api.use(express.static("public"));

api.use("/professors", professorRoutes);
api.use("/theses", thesisRoutes);

api.listen(PORT, ()=>{
    console.log("Server running in http://localhost:5000")
});