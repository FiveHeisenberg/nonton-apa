
import mysql from "mysql2/promise";

let pool;

export function getDb() {
    if (!pool) {
        const ca = process.env.TIDB_CA_CERT?.replace(/\\n/g, "\n").trim();

        if (!ca) {
            throw new Error("TIDB_CA_CERT is not configured");
        }

        pool = mysql.createPool({
            host: process.env.TIDB_HOST,
            port: Number(process.env.TIDB_PORT || 4000),
            user: process.env.TIDB_USER,
            password: process.env.TIDB_PASSWORD,
            database: process.env.TIDB_DATABASE,

            ssl: {
                ca: ca,
                minVersion: "TLSv1.2",
                rejectUnauthorized: true,
            },

            connectionLimit: 5,
        });
    }

    return pool;
}
