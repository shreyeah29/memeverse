import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  const emotions = await Promise.all([
    prisma.emotion.upsert({ where: { slug: "waiting" }, update: {}, create: { name: "Waiting", slug: "waiting", color: "#64748b" } }),
    prisma.emotion.upsert({ where: { slug: "disappointed" }, update: {}, create: { name: "Disappointed", slug: "disappointed", color: "#78716c" } }),
    prisma.emotion.upsert({ where: { slug: "angry" }, update: {}, create: { name: "Angry", slug: "angry", color: "#ef4444" } }),
    prisma.emotion.upsert({ where: { slug: "savage" }, update: {}, create: { name: "Savage", slug: "savage", color: "#a855f7" } }),
    prisma.emotion.upsert({ where: { slug: "funny" }, update: {}, create: { name: "Funny", slug: "funny", color: "#f59e0b" } }),
    prisma.emotion.upsert({ where: { slug: "confused" }, update: {}, create: { name: "Confused", slug: "confused", color: "#6366f1" } }),
    prisma.emotion.upsert({ where: { slug: "shocked" }, update: {}, create: { name: "Shocked", slug: "shocked", color: "#ec4899" } }),
    prisma.emotion.upsert({ where: { slug: "sarcastic" }, update: {}, create: { name: "Sarcastic", slug: "sarcastic", color: "#8b5cf6" } }),
    prisma.emotion.upsert({ where: { slug: "happy" }, update: {}, create: { name: "Happy", slug: "happy", color: "#22c55e" } }),
    prisma.emotion.upsert({ where: { slug: "sad" }, update: {}, create: { name: "Sad", slug: "sad", color: "#3b82f6" } }),
  ]);

  const actors = await Promise.all([
    prisma.actor.upsert({ where: { name: "Brahmanandam" }, update: {}, create: { name: "Brahmanandam" } }),
    prisma.actor.upsert({ where: { name: "Pawan Kalyan" }, update: {}, create: { name: "Pawan Kalyan" } }),
    prisma.actor.upsert({ where: { name: "Vennela Kishore" }, update: {}, create: { name: "Vennela Kishore" } }),
    prisma.actor.upsert({ where: { name: "Ali" }, update: {}, create: { name: "Ali" } }),
    prisma.actor.upsert({ where: { name: "Prakash Raj" }, update: {}, create: { name: "Prakash Raj" } }),
  ]);

  const movies = await Promise.all([
    prisma.movie.upsert({ where: { title: "Aha Naa Pellanta" }, update: {}, create: { title: "Aha Naa Pellanta", year: 2011 } }),
    prisma.movie.upsert({ where: { title: "F2" }, update: {}, create: { title: "F2", year: 2019 } }),
    prisma.movie.upsert({ where: { title: "Pokiri" }, update: {}, create: { title: "Pokiri", year: 2006 } }),
  ]);

  const tags = await Promise.all([
    prisma.tag.upsert({ where: { slug: "waiting" }, update: {}, create: { name: "waiting", slug: "waiting" } }),
    prisma.tag.upsert({ where: { slug: "late" }, update: {}, create: { name: "late", slug: "late" } }),
    prisma.tag.upsert({ where: { slug: "office" }, update: {}, create: { name: "office", slug: "office" } }),
    prisma.tag.upsert({ where: { slug: "meeting" }, update: {}, create: { name: "meeting", slug: "meeting" } }),
    prisma.tag.upsert({ where: { slug: "savage" }, update: {}, create: { name: "savage", slug: "savage" } }),
  ]);

  const emotionMap = Object.fromEntries(emotions.map((e) => [e.slug, e.id]));
  const actorMap = Object.fromEntries(actors.map((a) => [a.name, a.id]));
  const movieMap = Object.fromEntries(movies.map((m) => [m.title, m.id]));
  const tagMap = Object.fromEntries(tags.map((t) => [t.slug, t.id]));

  const memeData = [
    {
      title: "Brahmanandam Waiting",
      description: "Classic waiting meme when someone says they'll come in 5 minutes but it's been hours",
      imageUrl: "https://images.unsplash.com/photo-1611162616475-46b635cb6868?w=400&h=400&fit=crop",
      actorId: actorMap["Brahmanandam"],
      movieId: movieMap["Aha Naa Pellanta"],
      emotionSlugs: ["waiting", "disappointed"],
      tagSlugs: ["waiting", "late"],
      viewCount: 15420,
    },
    {
      title: "Ali Sarcastic Smile",
      description: "Sarcastic smile for when your manager schedules a Friday 6 PM meeting",
      imageUrl: "https://images.unsplash.com/photo-1611162616811-70d2505e5dcb?w=400&h=400&fit=crop",
      actorId: actorMap["Ali"],
      movieId: movieMap["F2"],
      emotionSlugs: ["sarcastic", "disappointed"],
      tagSlugs: ["office", "meeting"],
      viewCount: 25600,
    },
    {
      title: "Prakash Raj Savage",
      description: "Ultimate savage roast reaction for destroying someone with words",
      imageUrl: "https://images.unsplash.com/photo-1611162616475-46b635cb6868?w=400&h=400&fit=crop&sat=-50",
      actorId: actorMap["Prakash Raj"],
      movieId: movieMap["Pokiri"],
      emotionSlugs: ["savage", "angry"],
      tagSlugs: ["savage"],
      viewCount: 31200,
    },
  ];

  for (const meme of memeData) {
    const { emotionSlugs, tagSlugs, ...data } = meme;
    await prisma.memeTemplate.create({
      data: {
        ...data,
        language: "telugu",
        emotions: { connect: emotionSlugs.map((s) => ({ id: emotionMap[s] })) },
        tags: { connect: tagSlugs.map((s) => ({ id: tagMap[s] })) },
      },
    });
  }

  console.log("Seed completed!");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
