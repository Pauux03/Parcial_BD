const express = require("express");
const router = express.Router();
const professorDao = require("../dao/professor.dao")

router.post('/', professorDao.createProfessor);

module.exports = router;