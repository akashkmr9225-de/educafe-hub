// IndexNow ping - tell Bing/Yandex/Brave to re-crawl EduCafe Hub pages.
// Run after every deploy: node scripts/indexnow-ping.mjs
// Key file must stay live at https://educafehub.pages.dev/<key>.txt
const key = "1492a4068afc3e83d7907adafabe8fe5";
const host = "educafehub.pages.dev";
const sitemap = await (await fetch(`https://${host}/sitemap.xml`)).text();
const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const body = JSON.stringify({ host, key, keyLocation: `https://${host}/${key}.txt`, urlList });
for (const ep of ["https://api.indexnow.org/indexnow", "https://www.bing.com/indexnow"]) {
  const r = await fetch(ep, { method: "POST", headers: { "Content-Type": "application/json; charset=utf-8" }, body });
  console.log(ep, r.status, urlList.length, "urls");
}
