import mysql from "mysql2/promise"
import fs from "fs";
import path from "path";

let pool;
export function getDb() {
    if (!pool) {
        const caPath = path.resolve(process.cwd(), process.env.AUTH_CA || "isrgrootx1.pem");
        const ca = process.env.TIDB_CA_CERT
            ? process.env.TIDB_CA_CERT.replace(/\\n/g, "\n").trim()
            : fs.readFileSync(caPath, "utf8");
        pool = mysql.createPool({
            host: process.env.TIDB_HOST,
            port: Number(process.env.TIDB_PORT || 4000),
            user: process.env.TIDB_USER,
            password: process.env.TIDB_PASSWORD,
            database: process.env.TIDB_DATABASE,
            ssl: {
                minVersion: "TLSv1.2",
                rejectUnauthorized: true,
                ca,
            },
            connectionLimit: 5,
        });
    }
    return pool;
}