/**
 * Breite Tabellen im Blogtext am Handy lesbar machen (17.12.2026).
 *
 * Der Blogtext kommt als HTML aus dem CMS. Tabellen ab drei Spalten wurden
 * am Handy auf die Bildschirmbreite gequetscht, Wörter zerfielen in Silben.
 * Nach dem Bereinigen bekommt jede solche Tabelle einen Rahmen, der seitlich
 * wischen lässt, und darüber einen kurzen Hinweis, der nur am Handy sichtbar
 * ist. Gestaltung in src/index.css (.blog-tabelle). Am Rechner bleibt alles
 * wie bisher.
 *
 * Wird nach sanitizeRichHtml aufgerufen (BlogArticlePage.jsx) und im
 * statischen Blog-HTML nach sanitizeStaticBlogHtml (generate-seo-pages.mjs).
 * Nur feste Zeichenketten kommen dazu, nichts aus dem Artikeltext.
 */

export const BLOG_TABELLE_HINWEIS = 'Seitlich wischen, um alle Spalten zu sehen';

const spaltenDerErstenZeile = (tabelle) => {
  const zeile = tabelle.match(/<tr\b[\s\S]*?<\/tr>/i);
  return zeile ? (zeile[0].match(/<t[hd]\b/gi) || []).length : 0;
};

export const blogTabellenRahmen = (html = '') => {
  if (typeof html !== 'string' || !/<table\b/i.test(html)) return html;
  return html.replace(/<table\b[\s\S]*?<\/table>/gi, (tabelle) => {
    if (spaltenDerErstenZeile(tabelle) < 3) return tabelle;
    return `<p class="blog-tabelle-hinweis" aria-hidden="true">${BLOG_TABELLE_HINWEIS}</p><div class="blog-tabelle" role="region" aria-label="Tabelle, seitlich wischbar" tabindex="0">${tabelle}</div>`;
  });
};
