const dbAcademic = require('../services/mysqlAcademic.service');
const dbRepository = require('../services/mysqlRepository.service');

const createThesis = async (req, res) => {
  try {
    const {
      title,
      abstract,
      main_tutor_id,
      co_tutor_id,
      authors
    } = req.body;

    if (!title || !main_tutor_id) {
      return res.status(400).json({
        error: 'title and main_tutor_id are required'
      });
    }

    // Verificar que exista el tutor principal en academic_db
    const [mainTutorRows] = await dbAcademic.query(
      'SELECT id FROM professor WHERE id = ?',
      [main_tutor_id]
    );

    if (mainTutorRows.length === 0) {
      return res.status(404).json({
        error: 'Main tutor not found in academic database'
      });
    }

    // Si viene cotutor, verificar que exista
    if (co_tutor_id) {
      const [coTutorRows] = await dbAcademic.query(
        'SELECT id FROM professor WHERE id = ?',
        [co_tutor_id]
      );

      if (coTutorRows.length === 0) {
        return res.status(404).json({
          error: 'Co tutor not found in academic database'
        });
      }
    }

    // Contar tesis activas del tutor principal
    const [activeCountRows] = await dbRepository.query(
      `SELECT COUNT(*) AS active_count
       FROM thesis t
       INNER JOIN thesis_status ts
         ON t.current_status_id = ts.id
       WHERE t.main_tutor_id = ?
         AND ts.is_active = TRUE`,
      [main_tutor_id]
    );

    const activeCount = activeCountRows[0].active_count;

    if (activeCount >= 3) {
      return res.status(400).json({
        error: 'This professor already has 3 active theses'
      });
    }

    const [statusRows] = await dbRepository.query(
      'SELECT id FROM thesis_status WHERE name = ? LIMIT 1',
      ['Proposed']
    );

    if (statusRows.length === 0) {
      return res.status(500).json({
        error: 'Initial thesis status not found'
      });
    }

    const initialStatusId = statusRows[0].id;

    const [thesisResult] = await dbRepository.query(
      `INSERT INTO thesis
       (title, abstract, main_tutor_id, co_tutor_id, current_status_id)
       VALUES (?, ?, ?, ?, ?)`,
      [
        title,
        abstract || null,
        main_tutor_id,
        co_tutor_id || null,
        initialStatusId
      ]
    );

    const thesisId = thesisResult.insertId;

    await dbRepository.query(
      `INSERT INTO thesis_status_history
       (thesis_id, status_id, comments)
       VALUES (?, ?, ?)`,
      [thesisId, initialStatusId, 'Initial thesis registration']
    );

    if (Array.isArray(authors) && authors.length > 0) {
      for (const author of authors) {
        const { first_name, last_name, email, student_code } = author;

        if (!first_name || !last_name || !email || !student_code) {
          continue;
        }

        // revisar si ya existe por email o student_code
        const [existingAuthorRows] = await dbRepository.query(
          `SELECT id
           FROM author
           WHERE email = ? OR student_code = ?
           LIMIT 1`,
          [email, student_code]
        );

        let authorId;

        if (existingAuthorRows.length > 0) {
          authorId = existingAuthorRows[0].id;
        } else {
          const [authorResult] = await dbRepository.query(
            `INSERT INTO author
             (first_name, last_name, email, student_code)
             VALUES (?, ?, ?, ?)`,
            [first_name, last_name, email, student_code]
          );
          authorId = authorResult.insertId;
        }

        await dbRepository.query(
          `INSERT INTO thesis_author (thesis_id, author_id)
           VALUES (?, ?)`,
          [thesisId, authorId]
        );
      }
    }

    return res.status(201).json({
      message: 'Thesis created successfully',
      thesis_id: thesisId
    });

  } catch (error) {
    return res.status(500).json({
      error: error.message
    });
  }
};

const getThesisStatus = async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await dbRepository.query(
      `SELECT
          t.id,
          t.title,
          ts.name AS current_status
       FROM thesis t
       INNER JOIN thesis_status ts
         ON t.current_status_id = ts.id
       WHERE t.id = ?`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        error: 'Thesis not found'
      });
    }

    return res.json(rows[0]);

  } catch (error) {
    return res.status(500).json({
      error: error.message
    });
  }
};

module.exports = {
  createThesis,
  getThesisStatus
};