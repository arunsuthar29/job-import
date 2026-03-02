const axios = require("axios");
const { parseStringPromise } = require("xml2js");

async function fetchXml(url) {
  const res = await axios.get(url, { timeout: 30000 });
  return res.data;
}

function pickExternalId(item) {
  // depending on feed structure, use guid/link/title fallback
  return (
    item.guid?.[0]?._ ||
    item.guid?.[0] ||
    item.link?.[0] ||
    item.title?.[0] ||
    Math.random().toString(36).slice(2)
  );
}

function normalizeItem(item, sourceUrl) {
  return {
    sourceUrl,
    externalId: String(pickExternalId(item)),
    job: {
      title: item.title?.[0] || "",
      company: item["job:company"]?.[0] || item.company?.[0] || "",
      location: item["job:location"]?.[0] || item.location?.[0] || "",
      jobType: item["job:type"]?.[0] || "",
      category: item.category?.[0] || "",
      link: item.link?.[0] || "",
      description: item.description?.[0] || "",
      publishedAt: item.pubDate?.[0] ? new Date(item.pubDate[0]) : null,
    },
  };
}

async function fetchJobsFromFeed(url) {
  const xml = await fetchXml(url);
  const json = await parseStringPromise(xml, { explicitArray: true, mergeAttrs: true });

  // RSS typical path: rss.channel[0].item
  const items = json?.rss?.channel?.[0]?.item || [];
  return items.map((it) => normalizeItem(it, url));
}

module.exports = { fetchJobsFromFeed };