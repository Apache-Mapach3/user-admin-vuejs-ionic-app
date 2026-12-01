const url = process.env.VITE_SUPABASE_URL;
const anonKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  console.error('✖ Faltan VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY en .env.');
  process.exit(1);
}

const base = url.replace(/\/$/, '');
const headers = {
  apikey: anonKey,
  Authorization: `Bearer ${anonKey}`,
};

try {
  const rest = await fetch(`${base}/rest/v1/paises?select=id&limit=1`, { headers });
  if (!rest.ok) throw new Error(`REST respondió HTTP ${rest.status}`);
  console.log(`✔ REST responde (HTTP ${rest.status})`);

  const auth = await fetch(`${base}/auth/v1/settings`, { headers });
  if (!auth.ok) throw new Error(`Auth respondió HTTP ${auth.status}`);
  console.log('✔ Auth responde');
} catch (error) {
  const message = error instanceof Error ? error.message : 'Error desconocido';
  console.error(`✖ ${message}`);
  process.exit(1);
}
