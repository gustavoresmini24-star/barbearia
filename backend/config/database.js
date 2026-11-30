
const sql = require("mssql");

require("dotenv").config();


const config = {

    user: process.env.DB_USER,

    password: process.env.DB_PASSWORD,

    server: process.env.DB_SERVER || "localhost",

    database: process.env.DB_NAME || "MagnataBarber",

    port: Number(process.env.DB_PORT || 1433),

    options: {

        encrypt:
            String(process.env.DB_ENCRYPT).toLowerCase() === "true",

        trustServerCertificate:
            String(process.env.DB_TRUST_SERVER_CERTIFICATE).toLowerCase() !== "false"

    },

    pool: {

        max: 10,

        min: 0,

        idleTimeoutMillis: 30000

    }

};


let poolPromise;


function conectarBanco() {

    if (!poolPromise) {

        poolPromise = sql.connect(config).catch((erro) => {

            poolPromise = null;

            throw erro;

        });

    }

    return poolPromise;

}


module.exports = {
    sql,
    conectarBanco
};
