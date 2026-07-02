import { getMemeTemplates } from "@/actions/meme";
import { getActors } from "@/actions/actor";
import { getMovies } from "@/actions/movie";
import { getTags } from "@/actions/tag";
import { getEmotionsAdmin } from "@/actions/emotion";
import { GlassCard } from "@/components/glass-card";
import { Image, Users, Film, Tag, Smile } from "lucide-react";

export default async function AdminDashboard() {
  const [templates, actors, movies, tags, emotions] = await Promise.all([
    getMemeTemplates(),
    getActors(),
    getMovies(),
    getTags(),
    getEmotionsAdmin(),
  ]);

  const stats = [
    { label: "Meme Templates", count: templates.length, icon: Image },
    { label: "Actors", count: actors.length, icon: Users },
    { label: "Movies", count: movies.length, icon: Film },
    { label: "Tags", count: tags.length, icon: Tag },
    { label: "Emotions", count: emotions.length, icon: Smile },
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold">Dashboard</h1>
      <p className="mt-2 text-muted-foreground">
        Manage your meme templates and metadata
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => (
          <GlassCard key={stat.label}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
                <p className="text-3xl font-bold">{stat.count}</p>
              </div>
              <stat.icon className="size-8 text-purple-400/50" />
            </div>
          </GlassCard>
        ))}
      </div>

      {templates.length > 0 && (
        <div className="mt-12">
          <h2 className="text-xl font-semibold">Recent Templates</h2>
          <div className="mt-4 space-y-2">
            {templates.slice(0, 5).map((t) => (
              <GlassCard key={t.id} className="flex items-center justify-between p-4">
                <div>
                  <p className="font-medium">{t.title}</p>
                  <p className="text-sm text-muted-foreground">{t.language}</p>
                </div>
                {t.imageUrl && (
                  <img src={t.imageUrl} alt={t.title} className="size-12 rounded-lg object-cover" />
                )}
              </GlassCard>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
