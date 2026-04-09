const base = "http://localhost:7777";

async function req(path, { method = "GET", token, body } = {}) {
  const headers = {};
  if (body) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(base + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = text;
  }

  return { status: res.status, body: json };
}

const login = await req("/auth/login", {
  method: "POST",
  body: { email: "2726827@collegelacite.ca", password: "12345" },
});

console.log("login", login.status);
const token = login.body?.token;

const equipes = await req("/equipes/admin/completes", { token });
const users = await req("/equipes/users/allNonAdmin", { token });
const tournois = await req("/inscriptions/tournois-ouverts");

console.log("equipes", equipes.status, Array.isArray(equipes.body) ? equipes.body.length : equipes.body);
console.log("users", users.status, Array.isArray(users.body) ? users.body.length : users.body);
console.log("tournois", tournois.status, Array.isArray(tournois.body) ? tournois.body.length : tournois.body);
