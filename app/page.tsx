import { Navbar } from "@/components/navbar";
import { Hero } from "@/sections/hero";
import { TrendingMemes } from "@/sections/trending-memes";
import { BrowseByActor } from "@/sections/browse-by-actor";
import { BrowseByEmotion } from "@/sections/browse-by-emotion";
import { HowItWorks } from "@/sections/how-it-works";
import { Marquee, Footer } from "@/sections/footer";
import { getTrendingMemes, getActorsWithCount, getEmotions } from "@/lib/search";

export default async function HomePage() {
  const [memes, actors, emotions] = await Promise.all([
    getTrendingMemes(8),
    getActorsWithCount(),
    getEmotions(),
  ]);

  return (
    <main>
      <Navbar />
      <Hero />
      <Marquee />
      <TrendingMemes memes={memes} />
      <BrowseByActor actors={actors} />
      <BrowseByEmotion emotions={emotions} />
      <HowItWorks />
      <Footer />
    </main>
  );
}
