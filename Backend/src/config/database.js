require("dotenv").config();
const oracledb = require("oracledb");

const dbConfig = {
  user: process.env.DB1_USER,
  password: process.env.DB1_PASSWORD,
  connectString: process.env.DB1_CONNECT_STRING,
  poolAlias: "dbPool",
  transportConnectTimeout: 30,
};

async function initialize() {
  try {
    await oracledb.createPool(dbConfig);

    console.log("Oracle DB1 & DB2 Connection Pools Initialized");
  } catch (err) {
    console.error("Oracle DB Connection Error:", err);
    process.exit(1);
  }
}

async function getConnection() {
  return await oracledb.getConnection("dbPool");
}

module.exports = {
  initialize,
  getConnection,
};
