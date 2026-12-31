import { getDb } from "./db";

export async function findUserByUsername(username) {
  const db = getDb();
  const [rows] = await db.query(
    "SELECT id_user, username, email, password FROM tb_user WHERE username = ? LIMIT 1",
    [username]
  );
  return rows[0] || null;
}

export async function findUserByEmail(email) {
  const db = getDb();
  const [rows] = await db.query(
    "SELECT id_user FROM tb_user WHERE email = ? LIMIT 1",
    [email]
  );
  return rows[0] || null;
}

export async function createUser({ username, email, passwordHash }) {
  const db = getDb();
  const [result] = await db.query(
    "INSERT INTO tb_user (username, email, password) VALUES (?, ?, ?)",
    [username, email, passwordHash]
  );
  return result.insertId;
}

export async function updateUser(idUser, {username, email, passwordHash}) {
  const db = getDb();
  await db.query(
    "UPDATE tb_user SET username = ?, email = ?, password = COALESCE(?, password) WHERE id_user = ?",
    [username, email, passwordHash ?? null, idUser]
  );
}