import { storage } from "./storage";

export async function seed() {
  const history = await storage.getHistory();
  if (history.length === 0) {
    await storage.saveScrape({
      url: "https://example.com",
      title: "Example Domain",
      stats: {
        htmlSize: 1256,
        cssCount: 1,
        jsCount: 0
      }
    });
    console.log("Database seeded with example scrape");
  }
}
