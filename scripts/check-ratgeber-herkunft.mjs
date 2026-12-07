// Ratgeber-Anfragen: Healios eigene Ratgeber-Links tragen utm_source=healio.
// Diese interne Kennung darf die Herkunft der Einstiegsseite (zum Beispiel
// Instagram) nicht überschreiben. Der Weg über den Ratgeber bleibt im
// Kampagnenblock der Mail sichtbar. Prüfauftrag 07.12.2026.
import assert from 'node:assert/strict';
import test from 'node:test';

const RATGEBER = '?utm_source=healio&utm_medium=ratgeber&utm_campaign=altersvorsorge-ratgeber&utm_content=riester-alte-oder-neue-foerderung';

const laden = async (einstieg) => {
  globalThis.window = { location: { search: einstieg } };
  try {
    return await import(`../src/lib/campaign-landing.js?einstieg=${encodeURIComponent(einstieg)}&t=${Date.now()}`);
  } finally {
    delete globalThis.window;
  }
};

test('Einstieg Instagram, Anfrage über Ratgeber-Link: Herkunft bleibt Instagram', async () => {
  const landing = await laden('?utm_source=instagram&utm_medium=social&utm_campaign=profil');
  const utm = landing.readCampaignUtm(RATGEBER);
  assert.equal(utm.utm_source, 'instagram');
  assert.equal(utm.utm_medium, 'social');
  assert.equal(utm.utm_campaign, 'profil');
});

test('Kampagnenblock nennt Einstieg und den Weg über den Ratgeber', async () => {
  const landing = await laden('?utm_source=instagram&utm_medium=social&utm_campaign=profil');
  const text = landing.describeCampaignSource(RATGEBER);
  assert.match(text, /^utm_source: instagram\nutm_medium: social\nutm_campaign: profil/);
  assert.match(text, /Weg über healio\.de: utm_source: healio, utm_medium: ratgeber, utm_campaign: altersvorsorge-ratgeber, utm_content: riester-alte-oder-neue-foerderung/);
});

test('Einstieg ohne utm, Anfrage über Ratgeber-Link: interne Kennung bleibt sichtbar', async () => {
  const landing = await laden('');
  assert.equal(landing.readCampaignUtm(RATGEBER).utm_source, 'healio');
  assert.doesNotMatch(landing.describeCampaignSource(RATGEBER), /Weg über healio\.de/);
});

test('Fremde utm in der aktuellen Adresse haben weiter Vorrang', async () => {
  const landing = await laden('?utm_source=instagram&utm_medium=social');
  assert.equal(landing.readCampaignUtm('?utm_source=meta&utm_content=direkt').utm_source, 'meta');
  assert.equal(landing.readCampaignUtm('').utm_source, 'instagram');
});
