const base = "http://localhost:7777";

async function req(path, { method = "GET", body } = {}) {
  const headers = {};
  if (body) headers["Content-Type"] = "application/json";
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
    json = null;
  }
  return { status: res.status, json, text };
}

const health = await req("/api");
if (health.status !== 200) {
  console.log("health-fail", health.status, health.text);
  process.exit(1);
}

const tournois = await req("/inscriptions/tournois-ouverts");
const idTournoi = Number(tournois.json?.[0]?.IdTournoi);
if (!idTournoi) {
  console.log("tournoi-fail", tournois.status, tournois.text);
  process.exit(1);
}

const configs = await req(`/tournois/${idTournoi}/commandites`);
const monetaire = (configs.json || []).find((config) => config.TypeCommandite === "MONETAIRE");
if (!monetaire) {
  console.log("config-fail", configs.status, configs.text);
  process.exit(1);
}

const email = `test-commanditaire-${Date.now()}@example.com`;
const unique = Date.now();
const payload = {
  nom: "Test",
  prenom: "Sponsor",
  courriel: email,
  password: "12345",
  telephone: `613${String(unique).slice(-7)}`,
  adresse: "Adresse Test",
  dateNaissance: "1990-01-01",
  titre: "M.",
  numeroEntreprise: `NE-${unique}`,
  nomEntreprise: "Entreprise Test",
  idTournoi,
  commandites: [
    {
      idTournoiCommanditeConfig: monetaire.IdTournoiCommanditeConfig,
      joueurs: [],
    },
  ],
};

const create = await req("/inscriptions/commanditaire", { method: "POST", body: payload });
console.log("create-status", create.status);
console.log("create-body", create.json || create.text);

if (create.status !== 201) {
  process.exit(1);
}
