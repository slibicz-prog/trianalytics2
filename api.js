// Netlify Function — proxy sécurisé vers api.triathlon.org
// La clé API est lue depuis les variables d'environnement Netlify (jamais exposée au navigateur)
exports.handler = async function(event) {
  const API_KEY = process.env.TRIATHLON_API_KEY;
  if (!API_KEY) {
    return { statusCode: 500, body: JSON.stringify({ error: 'Clé API non configurée sur le serveur.' }) };
  }

  // Le chemin de l'API WT est passé en query param : ?path=/events?per_page=10
  const path = event.queryStringParameters?.path || '';
  if (!path) {
    return { statusCode: 400, body: JSON.stringify({ error: 'Paramètre "path" manquant.' }) };
  }

  const url = `https://api.triathlon.org/v1${path}`;
  try {
    const res = await fetch(url, { headers: { apikey: API_KEY } });
    const body = await res.text();
    return {
      statusCode: res.status,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
      body,
    };
  } catch (err) {
    return { statusCode: 502, body: JSON.stringify({ error: 'Erreur réseau vers api.triathlon.org : ' + err.message }) };
  }
};
