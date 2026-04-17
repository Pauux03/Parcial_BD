const dbAcademic = require("../services/mysqlAcademic.service");

const createProfessor = async (req, res) => {
  try {
    const { first_name, last_name, email, phone, institutional_status } = req.body;

    if (!first_name || !last_name || !email || !institutional_status) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const [result] = await dbAcademic.query(
      `INSERT INTO professor
      (first_name, last_name, email, phone, institutional_status)
      VALUES (?, ?, ?, ?, ?)`,
      [first_name, last_name, email, phone || null, institutional_status]
    );

    return res.status(201).json({
      message: "Professor created successfully",
      id: result.insertId
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

module.exports = {
  createProfessor
};