const express = require("express");
const router = express.Router();
const thesisDao = require("../dao/thesis.dao")

router.post('/', thesisDao.createThesis);
router.get('/:id/status', thesisDao.getThesisStatus);

module.exports = router;