const mysql = require('mysql2/promise');
const config = require('../env/mysqlAcademicConfig');

const pool = mysql.createPool(config);

module.exports = pool;