/**
 * SEO Page Generator
 *
 * Läuft nach `vite build` und erzeugt für jede Route eine eigene
 * index.html mit korrekten Meta-Tags (Title, Description, Canonical,
 * OG-Tags, hreflang). Damit sieht Google für jede Seite einzigartige,
 * keyword-optimierte Meta-Daten.
 *
 * Usage: node scripts/generate-seo-pages.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { seoRoutes } from './seo-routes.mjs';
import { serializeJsonLd } from '../src/lib/contentSecurity.js';
import { sanitizeStaticBlogHtml } from './lib/blogContentSecurity.mjs';
import { applyBlogEditorialFixes } from '../src/lib/blogEditorialFixes.js';
import {
  createBlogArticleSchema as createNormalizedBlogArticleSchema,
  getBlogRelatedLinks,
  getBlogAuthor,
  getBlogFaqSchema,
} from '../src/lib/blogSeo.js';
import { createEditorialTransparencyHtml } from '../src/content/editorialTransparency.js';
import { planBlogLeistungsweg, planeBlogText } from '../src/content/leistungsweg.js';
import { blogTabellenRahmen } from '../src/lib/blogTabellen.js';
import { leistungsHinweisEndeHtml, leistungsHinweisMitteHtml } from '../src/lib/leistungswegMarkup.js';
import {
  describeSnapshotAge,
  fetchWithRetry,
  normalizeSnapshotArticle,
  resolveContentApiOrigin,
} from './lib/contentApiFallback.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '..', 'dist');
const articleApiBase = resolveContentApiOrigin(process.env.VITE_APP_API_URL || 'https://app.healio.de');
const articleCachePath = path.resolve(__dirname, '..', 'public', 'data', 'blog-articles-cache.json');

// Basis-Template laden (die von Vite gebaute index.html)
const templatePath = path.join(distDir, 'index.html');

if (!fs.existsSync(templatePath)) {
  console.error('dist/index.html nicht gefunden. Bitte erst `vite build` ausführen.');
  process.exit(1);
}

const template = fs.readFileSync(templatePath, 'utf-8');

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

const ORGANIZATION_ID = 'https://healio.de/#organization';
const WEBSITE_ID = 'https://healio.de/#website';

function schemaTypes(schema) {
  if (!schema || typeof schema !== 'object') return [];
  return Array.isArray(schema['@type']) ? schema['@type'] : [schema['@type']].filter(Boolean);
}

function isWebPageSchema(schema) {
  return schemaTypes(schema).includes('WebPage');
}

function isIndexableRoute(route) {
  return !/^noindex\b/i.test(route.robots || 'index, follow');
}

function createRouteWebPageSchema(route) {
  return {
    '@type': 'WebPage',
    '@id': `${route.canonical}#webpage`,
    url: route.canonical,
    name: route.title,
    description: route.description,
    inLanguage: route.lang === 'en' ? 'en-US' : 'de-DE',
    isPartOf: { '@id': WEBSITE_ID },
    about: { '@id': ORGANIZATION_ID },
  };
}

function replaceNestedWebPageDefinitions(value, webPageId) {
  if (Array.isArray(value)) {
    return value.map((entry) => replaceNestedWebPageDefinitions(entry, webPageId));
  }
  if (!value || typeof value !== 'object') return value;
  if (isWebPageSchema(value)) return { '@id': webPageId };

  return Object.fromEntries(
    Object.entries(value).map(([key, entry]) => [
      key,
      replaceNestedWebPageDefinitions(entry, webPageId),
    ]),
  );
}

function getRootSchemaEntries(schemaMarkup) {
  if (!schemaMarkup) return [];
  if (Array.isArray(schemaMarkup)) {
    return schemaMarkup.flatMap((entry) => getRootSchemaEntries(entry));
  }
  if (typeof schemaMarkup !== 'object') return [];
  if (Array.isArray(schemaMarkup['@graph'])) {
    return schemaMarkup['@graph'].flatMap((entry) => getRootSchemaEntries(entry));
  }
  return [schemaMarkup];
}

function getAdditionalSchemaEntries(schemaMarkup, webPageId) {
  const roots = getRootSchemaEntries(schemaMarkup);

  return roots
    .filter((entry) => entry && typeof entry === 'object' && !isWebPageSchema(entry))
    .map((entry) => {
      const { '@context': _context, ...schema } = entry;
      return replaceNestedWebPageDefinitions(schema, webPageId);
    });
}

function uniqueSchemaEntries(entries) {
  const seen = new Set();
  return entries.filter((entry) => {
    const key = entry?.['@id'] || JSON.stringify(entry);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function mergeRouteSchemas(html, route, schemaMarkup) {
  const rootSchemas = getRootSchemaEntries(schemaMarkup);
  const needsWebPage = isIndexableRoute(route) || rootSchemas.some(isWebPageSchema);
  const webPageSchema = needsWebPage ? createRouteWebPageSchema(route) : null;
  const webPageId = `${route.canonical}#webpage`;
  const additionalSchemas = getAdditionalSchemaEntries(schemaMarkup, webPageId);
  let merged = false;

  const nextHtml = html.replace(
    /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,
    (script, json) => {
      if (merged) return script;

      try {
        const parsed = JSON.parse(json);
        if (!Array.isArray(parsed['@graph'])) return script;
        if (!parsed['@graph'].some((entry) => entry?.['@id'] === WEBSITE_ID)) return script;

        const baseSchemas = parsed['@graph'].filter((entry) => !isWebPageSchema(entry));
        parsed['@graph'] = uniqueSchemaEntries([
          ...baseSchemas,
          ...(webPageSchema ? [webPageSchema] : []),
          ...additionalSchemas,
        ]);
        merged = true;
        return `<script type="application/ld+json">${serializeJsonLd(parsed)}</script>`;
      } catch {
        return script;
      }
    },
  );

  if (!merged) {
    throw new Error(`SEO: Basis-JSON-LD-Graph fehlt für ${route.path}`);
  }

  return nextHtml;
}

function getBlogSlug(routePath) {
  const match = routePath.match(/^\/blog\/([^/]+)$/);
  return match ? match[1] : null;
}

function stripLeadingArticleHeading(html = '') {
  return html
    .replace(/^(\s*<article\b[^>]*>\s*)<h1[^>]*>[\s\S]*?<\/h1>/i, '$1')
    .replace(/^\s*<h1[^>]*>[\s\S]*?<\/h1>/i, '');
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Intl.DateTimeFormat('de-DE', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(dateStr));
}

function createStaticBlogArticleHtml(article, lang = 'de') {
  const safeContent = blogTabellenRahmen(sanitizeStaticBlogHtml(
    stripLeadingArticleHeading(article.content_html || ''),
  ));
  // Stand wie in BlogArticlePage.jsx: das Änderungsdatum, wenn es nach der
  // Erstveröffentlichung liegt.
  const geaendert = article.updated_at && article.published_at && new Date(article.updated_at) > new Date(article.published_at);
  const published = geaendert ? `Stand ${formatDate(article.updated_at)}` : formatDate(article.published_at);
  const meta = [
    getBlogAuthor(article).name,
    published,
    article.reading_time_minutes ? `${article.reading_time_minutes} Min. Lesezeit` : '',
  ].filter(Boolean).join(' · ');
  const relatedLinks = getBlogRelatedLinks(article.slug);
  // Leistungsweg (27.10.2026): wie BlogArticlePage.jsx der erste Hinweis
  // unter dem ersten Absatz (seit 17.12.2026), bei langen Texten ein zweiter
  // an einer H2-Grenze, und am Ende der Abschluss-Block. Der Ziel-Kasten der
  // geladenen Seite fehlt hier, deshalb steht der Block im statischen HTML immer.
  const leistungsweg = planBlogLeistungsweg({ slug: article.slug, targetGroup: article.target_group });
  const { teile, plaetze } = planeBlogText(safeContent);
  const contentMarkup = teile
    .map((part, index) => (index === 0
      ? `<div class="prose prose-lg max-w-none">${part}</div>`
      : `${leistungsHinweisMitteHtml(leistungsweg.ziel, { platz: plaetze[index - 1] })}\n        <div class="prose prose-lg max-w-none mt-10">${part}</div>`))
    .join('\n        ');
  const leistungswegEnde = leistungsHinweisEndeHtml(leistungsweg.ziel);
  const relatedMarkup = relatedLinks.length > 0
    ? `<aside class="mt-12 rounded-2xl border border-emerald-100 bg-[#f4fbf8] p-6 sm:p-8">
        <h2 class="text-xl font-bold text-[#464f5d] mb-4">Passend zu diesem Thema</h2>
        <ul class="grid gap-3 sm:grid-cols-3">
          ${relatedLinks.map((link) => `<li><a href="${escapeHtml(link.href)}" class="flex h-full items-center rounded-xl border border-emerald-100 bg-white px-4 py-3 text-sm font-semibold text-[#076046]">${escapeHtml(link.label)}</a></li>`).join('\n          ')}
        </ul>
      </aside>`
    : '';

  return `
    <article class="pt-32 pb-20 break-words hyphens-auto" data-static-blog-article>
      <header class="max-w-3xl mx-auto px-4 mb-12">
        <p class="text-sm font-medium text-[#25c990] mb-4">Healio Ratgeber</p>
        <h1 class="text-3xl md:text-4xl font-bold text-[#464f5d] mb-4 leading-tight">${escapeHtml(article.title || 'Healio Ratgeber')}</h1>
        <p class="text-sm text-gray-500">${escapeHtml(meta)}</p>
      </header>
      <div class="max-w-3xl mx-auto px-4">
        ${contentMarkup}
        ${leistungswegEnde}
        ${relatedMarkup}
        ${createEditorialTransparencyHtml(getBlogAuthor(article).name, lang)}
      </div>
    </article>
  `;
}

function createBlogArticleSchema(article, route) {
  const normalizedArticleSchema = createNormalizedBlogArticleSchema(article, route.canonical);
  const { '@context': _context, ...articleSchema } = normalizedArticleSchema;
  const graph = [
    articleSchema,
  ];

  const faqSchema = getBlogFaqSchema(article);
  if (faqSchema) graph.push(faqSchema);

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

// Bis zu drei Versuche mit je 8 s Zeitgrenze (Netzfehler, Zeitüberschreitung
// und 5xx). Danach greift der geprüfte Schnappschuss in loadBlogArticles().
async function fetchArticle(slug) {
  try {
    const response = await fetchWithRetry(
      `${articleApiBase}/api/v1/content/articles?slug=${encodeURIComponent(slug)}`,
      { label: 'SEO' },
    );

    if (response.status < 200 || response.status >= 300) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = JSON.parse(response.body.toString('utf8'));
    return data.article || null;
  } catch (error) {
    console.warn(`SEO: Blogartikel "${slug}" konnte nicht vorgeladen werden: ${error.message}`);
    return null;
  }
}

function isCompleteBlogArticle(article) {
  return typeof article?.slug === 'string'
    && article.slug.trim().length > 0
    && typeof article.title === 'string'
    && article.title.trim().length >= 10
    && typeof article.meta_description === 'string'
    && article.meta_description.trim().length >= 40
    && typeof article.content_html === 'string'
    && article.content_html.trim().length >= 500;
}

function loadCachedBlogArticles() {
  if (!fs.existsSync(articleCachePath)) {
    throw new Error('SEO: Geprüfter Blog-Cache fehlt. Vor dem Build `npm run sync:blog-cache` ausführen.');
  }

  const articles = JSON.parse(fs.readFileSync(articleCachePath, 'utf8'));
  if (!Array.isArray(articles)) throw new Error('SEO: Blog-Cache hat ein ungültiges Format.');

  const invalidArticles = articles.filter((article) => !isCompleteBlogArticle(article));
  if (invalidArticles.length > 0) {
    throw new Error(`SEO: Blog-Cache enthält unvollständige Artikel: ${invalidArticles.map((article) => article?.slug || '(ohne Slug)').join(', ')}`);
  }

  return new Map(articles
    .map(normalizeSnapshotArticle)
    .map(applyBlogEditorialFixes)
    .map((article) => [article.slug, article]));
}

async function loadBlogArticles() {
  const slugs = [...new Set(seoRoutes.map((route) => getBlogSlug(route.path)).filter(Boolean))];
  const cachedArticles = loadCachedBlogArticles();
  const fallbackSlugs = [];
  const outdatedSlugs = [];

  const entries = await Promise.all(slugs.map(async (slug) => {
    const liveArticle = applyBlogEditorialFixes(await fetchArticle(slug));
    const cachedArticle = cachedArticles.get(slug);
    if (isCompleteBlogArticle(liveArticle)) {
      // Nur Hinweis: weicht der Schnappschuss vom Live-Stand ab, sollte er
      // aufgefrischt werden, damit ein späterer Störfall den aktuellen Text zeigt.
      if (!cachedArticle || ['title', 'meta_description', 'excerpt', 'content_html', 'geo_section']
        .some((field) => (liveArticle[field] || '') !== (cachedArticle[field] || ''))) {
        outdatedSlugs.push(slug);
      }
      return [slug, liveArticle];
    }

    if (cachedArticle) fallbackSlugs.push(slug);
    return [slug, cachedArticle || null];
  }));

  const missingSlugs = entries.filter(([, article]) => !article).map(([slug]) => slug);
  if (missingSlugs.length > 0) {
    throw new Error(`SEO: Kein vollständiger Artikel für indexierbare Routen: ${missingSlugs.join(', ')}`);
  }

  if (fallbackSlugs.length > 0) {
    console.warn(
      `\nSEO: ================= WARNUNG: SCHNAPPSCHUSS VERWENDET =================\n`
      + `SEO: ${fallbackSlugs.length} von ${slugs.length} Blogartikeln kamen nicht von der Content-API, sondern aus\n`
      + `SEO: public/data/blog-articles-cache.json, ${describeSnapshotAge().text}.\n`
      + `SEO: Ersetzt: ${fallbackSlugs.sort().join(', ')}\n`
      + `SEO: ===================================================================\n`,
    );
  }

  if (outdatedSlugs.length > 0) {
    console.warn(
      `SEO: Hinweis: Schnappschuss weicht bei ${outdatedSlugs.length} Artikel(n) vom Live-Stand ab `
      + `(${outdatedSlugs.sort().join(', ')}). Auffrischen mit \`npm run sync:blog-cache\` und committen.`,
    );
  }

  return new Map(entries);
}

function generateHtml(route, article = null) {
  if (article) {
    route = { ...route, title: article.title, description: article.meta_description };
  }
  let html = template;
  const e = escapeHtml;

  // Title
  html = html.replace(
    /<title>[^<]*<\/title>/,
    `<title>${e(route.title)}</title>`
  );

  // Meta Description
  // Trägt data-react-helmet="true", damit react-helmet dieses vorbefüllte
  // Tag beim Hydrieren als "eigenes" erkennt und ersetzt statt ein zweites
  // anzuhängen (gleiches Prinzip wie beim Canonical-Link unten).
  html = html.replace(
    /<meta name="description" content="[^"]*"(?: data-react-helmet="true")?>/,
    `<meta name="description" content="${e(route.description)}" data-react-helmet="true">`
  );

  // Robots
  const robotsTag = `<meta name="robots" content="${e(route.robots || 'index, follow')}" data-react-helmet="true">`;
  if (/<meta name="robots" content="[^"]*"(?: data-react-helmet="true")?>/.test(html)) {
    html = html.replace(/<meta name="robots" content="[^"]*"(?: data-react-helmet="true")?>/, robotsTag);
  } else {
    html = html.replace(
      /(<meta name="description" content="[^"]*"(?: data-react-helmet="true")?>)/,
      `$1\n    ${robotsTag}`
    );
  }

  // Keywords: Google ignoriert dieses Tag, aber wenn es vorhanden ist,
  // darf es keine seitenfremden Root-Keywords auf Unterseiten vererben.
  // Wird von SEOHead/Helmet nicht gerendert, braucht also kein
  // data-react-helmet-Attribut.
  const keywordsRegex = /<meta name="keywords" content="[^"]*">\n?/;
  if (route.keywords) {
    const keywordsTag = `<meta name="keywords" content="${e(route.keywords)}">`;
    if (keywordsRegex.test(html)) {
      html = html.replace(keywordsRegex, `${keywordsTag}\n`);
    } else {
      html = html.replace(
        /(<meta name="robots" content="[^"]*"(?: data-react-helmet="true")?>)/,
        `$1\n    ${keywordsTag}`
      );
    }
  } else {
    html = html.replace(keywordsRegex, '');
  }

  // Canonical URL
  html = html.replace(
    /<link rel="canonical" href="[^"]*"(?: data-react-helmet="true")?>/,
    `<link rel="canonical" href="${e(route.canonical)}" data-react-helmet="true">`
  );

  // Open Graph Tags
  // Alle hier ersetzten/eingefügten Tags tragen data-react-helmet="true",
  // damit SEOHead (react-helmet) sie beim Hydrieren übernimmt statt ein
  // zweites, dupliziertes Tag anzuhängen.
  html = html.replace(
    /<meta property="og:title" content="[^"]*"(?: data-react-helmet="true")?>/,
    `<meta property="og:title" content="${e(route.title)}" data-react-helmet="true">`
  );
  html = html.replace(
    /<meta property="og:description" content="[^"]*"(?: data-react-helmet="true")?>/,
    `<meta property="og:description" content="${e(route.description)}" data-react-helmet="true">`
  );
  html = html.replace(
    /<meta property="og:url" content="[^"]*"(?: data-react-helmet="true")?>/,
    `<meta property="og:url" content="${e(route.canonical)}" data-react-helmet="true">`
  );
  html = html.replace(
    /<meta property="og:locale" content="[^"]*"(?: data-react-helmet="true")?>/,
    `<meta property="og:locale" content="${route.lang === 'de' ? 'de_DE' : 'en_US'}" data-react-helmet="true">`
  );
  if (route.ogImage) {
    html = html.replace(
      /<meta property="og:image" content="[^"]*"(?: data-react-helmet="true")?>/,
      `<meta property="og:image" content="${e(route.ogImage)}" data-react-helmet="true">`
    );
    html = html.replace(
      /<meta name="twitter:image" content="[^"]*"(?: data-react-helmet="true")?>/,
      `<meta name="twitter:image" content="${e(route.ogImage)}" data-react-helmet="true">`
    );
  }
  if (route.ogImageWidth) {
    html = html.replace(
      /<meta property="og:image:width" content="[^"]*"(?: data-react-helmet="true")?>/,
      `<meta property="og:image:width" content="${e(String(route.ogImageWidth))}" data-react-helmet="true">`
    );
  }
  if (route.ogImageHeight) {
    html = html.replace(
      /<meta property="og:image:height" content="[^"]*"(?: data-react-helmet="true")?>/,
      `<meta property="og:image:height" content="${e(String(route.ogImageHeight))}" data-react-helmet="true">`
    );
  }
  if (route.ogImageAlt) {
    const ogImageAltTag = `<meta property="og:image:alt" content="${e(route.ogImageAlt)}" data-react-helmet="true">`;
    if (/<meta property="og:image:alt" content="[^"]*"(?: data-react-helmet="true")?>/.test(html)) {
      html = html.replace(/<meta property="og:image:alt" content="[^"]*"(?: data-react-helmet="true")?>/, ogImageAltTag);
    } else {
      html = html.replace(/(<meta property="og:image" content="[^"]*"(?: data-react-helmet="true")?>)/, `$1\n    ${ogImageAltTag}`);
    }

    const twitterImageAltTag = `<meta name="twitter:image:alt" content="${e(route.ogImageAlt)}" data-react-helmet="true">`;
    if (/<meta name="twitter:image:alt" content="[^"]*"(?: data-react-helmet="true")?>/.test(html)) {
      html = html.replace(/<meta name="twitter:image:alt" content="[^"]*"(?: data-react-helmet="true")?>/, twitterImageAltTag);
    } else {
      html = html.replace(/(<meta name="twitter:image" content="[^"]*"(?: data-react-helmet="true")?>)/, `$1\n    ${twitterImageAltTag}`);
    }
  }

  // Twitter Tags
  html = html.replace(
    /<meta name="twitter:title" content="[^"]*"(?: data-react-helmet="true")?>/,
    `<meta name="twitter:title" content="${e(route.title)}" data-react-helmet="true">`
  );
  html = html.replace(
    /<meta name="twitter:description" content="[^"]*"(?: data-react-helmet="true")?>/,
    `<meta name="twitter:description" content="${e(route.description)}" data-react-helmet="true">`
  );

  // HTML lang Attribut
  html = html.replace(
    /<html lang="[^"]*">/,
    `<html lang="${route.lang}">`
  );

  // hreflang Tags einfügen (vor </head>)
  // SEOHead rendert dieselben hreflang-Links zur Laufzeit über react-helmet;
  // data-react-helmet="true" verhindert, dass beim Hydrieren ein zweiter
  // Satz angehängt wird (gleiches Prinzip wie beim Canonical-Link).
  if (route.hreflang) {
    const hreflangTags = Object.entries(route.hreflang)
      .map(([lang, url]) => `    <link rel="alternate" hreflang="${lang}" href="${e(url)}" data-react-helmet="true" />`)
      .join('\n');
    const xDefault = `    <link rel="alternate" hreflang="x-default" href="${e(route.hreflang.de || route.canonical)}" data-react-helmet="true" />`;

    html = html.replace(
      '</head>',
      `${hreflangTags}\n${xDefault}\n  </head>`
    );
  }

  if (article) {
    html = html.replace(
      '<div id="root"></div>',
      `<div id="root">${createStaticBlogArticleHtml(article, route.lang)}</div>`
    );
  }

  // Ein kanonischer WebPage-Knoten pro indexierbarer Route. Weitere
  // Route-Schemas (z. B. FAQ, Service oder Article) werden in denselben
  // Basis-Graph übernommen, ohne zusätzliche WebPage-Definitionen zu erben.
  const schemaMarkup = route.schemaMarkup || (article ? createBlogArticleSchema(article, route) : null);
  html = mergeRouteSchemas(html, route, schemaMarkup);

  return html;
}

// Für jede Route eine eigene HTML-Datei erzeugen
let count = 0;
const blogArticles = await loadBlogArticles();

for (const route of seoRoutes) {
  const slug = getBlogSlug(route.path);
  const html = generateHtml(route, slug ? blogArticles.get(slug) : null);

  if (route.path === '/') {
    // Root-Route: dist/index.html überschreiben
    fs.writeFileSync(templatePath, html);
  } else {
    // Unterseiten: dist/[route]/index.html erstellen
    const routeDir = path.join(distDir, route.path);
    fs.mkdirSync(routeDir, { recursive: true });
    fs.writeFileSync(path.join(routeDir, 'index.html'), html);
  }

  count++;
}

// 404-Fallback erzeugen.
//
// Unbekannte URLs liefen bisher ueber den Vercel-Catch-all auf die
// Startseiten-HTML. Damit sah Googlebot fuer jede Tippfehler- oder Alt-URL
// 200 OK + <link rel="canonical" href="https://healio.de"> und meldete sie
// als "Alternative Seite mit richtigem kanonischen Tag".
//
// Diese Seite bekommt deshalb bewusst KEIN Canonical (sonst zeigt sie wieder
// auf die Startseite) und ein hartes noindex. Die SPA laedt normal weiter und
// rendert die NotFoundPage, damit alte Links aus Flyern und QR-Codes weiter
// auf einer bedienbaren Seite mit Navigation landen.
{
  let notFound = template;
  notFound = notFound.replace(
    /<title>[^<]*<\/title>/,
    '<title>Seite nicht gefunden | Healio</title>'
  );
  notFound = notFound.replace(
    /<meta name="description" content="[^"]*"(?: data-react-helmet="true")?>/,
    '<meta name="description" content="Diese Seite existiert nicht oder wurde verschoben." data-react-helmet="true">'
  );
  const robotsTag = '<meta name="robots" content="noindex, follow" data-react-helmet="true">';
  if (/<meta name="robots" content="[^"]*"(?: data-react-helmet="true")?>/.test(notFound)) {
    notFound = notFound.replace(/<meta name="robots" content="[^"]*"(?: data-react-helmet="true")?>/, robotsTag);
  } else {
    notFound = notFound.replace(
      /(<meta name="description" content="[^"]*"(?: data-react-helmet="true")?>)/,
      `$1\n    ${robotsTag}`
    );
  }
  // Canonical und hreflang entfernen: eine 404-Seite darf auf nichts zeigen.
  notFound = notFound.replace(/\s*<link rel="canonical" href="[^"]*"(?: data-react-helmet="true")?>/g, '');
  notFound = notFound.replace(/\s*<link rel="alternate" hreflang="[^"]*" href="[^"]*"(?: data-react-helmet="true")?\s*\/?>/g, '');
  notFound = notFound.replace(/<meta name="keywords" content="[^"]*">\n?/, '');
  fs.writeFileSync(path.join(distDir, '404.html'), notFound);
}

console.log(`SEO: ${count} Seiten mit individuellen Meta-Tags generiert. ${blogArticles.size} Blogartikel statisch vorgeladen. 404-Fallback erzeugt.`);
