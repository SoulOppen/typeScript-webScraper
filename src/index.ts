import { crawlSiteAsync } from "./crawl";

async function main() {
    const [, , baseURL, maxConcurrencyArg, maxPagesArg] = process.argv;

    if (!baseURL) {
        console.error("Usage: npm run start <URL> <maxConcurrency> <maxPages>");
        process.exit(1);
    }

    const maxConcurrency = Number(maxConcurrencyArg) || 5;
    const maxPages = Number(maxPagesArg) || 100;

    crawlSiteAsync(baseURL, maxConcurrency, maxPages)
        .then((pages) => {
            for (const [url, count] of Object.entries(pages)) {
                console.log(`${url}: ${count}`);
            }
        });

}

main();