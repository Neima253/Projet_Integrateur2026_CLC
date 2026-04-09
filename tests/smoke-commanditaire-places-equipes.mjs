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

function makePlayer(prefix, index) {
  return {
    prenom: `${prefix}Prenom${index + 1}`,
    nom: `${prefix}Nom${index + 1}`,
    telephone: `613555${String(1000 + index).padStart(4, "0")}`,
    courrielProfessionnel: `${prefix.toLowerCase()}-${Date.now()}-${index + 1}@example.com`,
  };
}

async function run() {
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

  const configsRes = await req(`/tournois/${idTournoi}/commandites`);
  const configs = Array.isArray(configsRes.json) ? configsRes.json : [];

  const placesConfig =
    configs.find((c) => c.TypeCommandite === "PLACES" && Number(c.QuantitePlaces || 0) > 0 && Number(c.QuantitePlaces || 0) <= 5) ||
    configs.find((c) => c.TypeCommandite === "PLACES" && Number(c.QuantitePlaces || 0) > 0);

  const equipesConfig =
    configs.find((c) => c.TypeCommandite === "EQUIPES" && Number(c.QuantiteEquipes || 0) >= 1) ||
    configs.find((c) => c.TypeCommandite === "EQUIPES");

  if (!placesConfig || !equipesConfig) {
    console.log("config-fail", { hasPlaces: Boolean(placesConfig), hasEquipes: Boolean(equipesConfig) });
    process.exit(1);
  }

  const placesCount = Math.max(1, Number(placesConfig.QuantitePlaces || 1));
  const equipesCount = 4;

  const placesPayload = {
    nom: "Test",
    prenom: "SponsorPlaces",
    courriel: `test-commanditaire-places-${Date.now()}@example.com`,
    password: "12345",
    telephone: "6130000101",
    adresse: "Adresse Test Places",
    dateNaissance: "1990-01-01",
    titre: "Mme",
    numeroEntreprise: `NE-PL-${Date.now()}`,
    nomEntreprise: "Entreprise Places Test",
    idTournoi,
    commandites: [
      {
        idTournoiCommanditeConfig: placesConfig.IdTournoiCommanditeConfig,
        joueurs: Array.from({ length: placesCount }, (_, index) => makePlayer("Places", index)),
      },
    ],
  };

  const equipesPayload = {
    nom: "Test",
    prenom: "SponsorEquipes",
    courriel: `test-commanditaire-equipes-${Date.now()}@example.com`,
    password: "12345",
    telephone: "6130000202",
    adresse: "Adresse Test Equipes",
    dateNaissance: "1990-01-01",
    titre: "M.",
    numeroEntreprise: `NE-EQ-${Date.now()}`,
    nomEntreprise: "Entreprise Equipes Test",
    idTournoi,
    commandites: [
      {
        idTournoiCommanditeConfig: equipesConfig.IdTournoiCommanditeConfig,
        joueurs: Array.from({ length: equipesCount }, (_, index) => makePlayer("Equipes", index)),
      },
    ],
  };

  const placesCreate = await req("/inscriptions/commanditaire", { method: "POST", body: placesPayload });
  console.log("places-status", placesCreate.status);
  console.log("places-body", placesCreate.json || placesCreate.text);

  const equipesCreate = await req("/inscriptions/commanditaire", { method: "POST", body: equipesPayload });
  console.log("equipes-status", equipesCreate.status);
  console.log("equipes-body", equipesCreate.json || equipesCreate.text);

  if (placesCreate.status !== 201 || equipesCreate.status !== 201) {
    process.exit(1);
  }
}

await run();
