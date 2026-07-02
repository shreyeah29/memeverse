import { getMovies, createMovie, deleteMovie } from "@/actions/movie";
import { GlassCard } from "@/components/glass-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Trash2 } from "lucide-react";

export default async function MoviesPage() {
  const movies = await getMovies();

  return (
    <div>
      <h1 className="text-3xl font-bold">Movies</h1>
      <p className="mt-2 text-muted-foreground">Manage movie references</p>

      <GlassCard className="mt-8 max-w-md">
        <form action={createMovie} className="space-y-4">
          <div>
            <Label htmlFor="title">Movie Title</Label>
            <Input id="title" name="title" required placeholder="Aha Naa Pellanta" className="mt-1" />
          </div>
          <div>
            <Label htmlFor="year">Year (optional)</Label>
            <Input id="year" name="year" type="number" placeholder="2011" className="mt-1" />
          </div>
          <Button type="submit" className="bg-purple-600 hover:bg-purple-700">
            Add Movie
          </Button>
        </form>
      </GlassCard>

      <div className="mt-8 space-y-2">
        {movies.map((movie) => (
          <GlassCard key={movie.id} className="flex items-center justify-between p-4">
            <div>
              <span className="font-medium">{movie.title}</span>
              {movie.year && (
                <span className="ml-2 text-sm text-muted-foreground">({movie.year})</span>
              )}
            </div>
            <form
              action={async () => {
                "use server";
                await deleteMovie(movie.id);
              }}
            >
              <Button type="submit" variant="ghost" size="icon" className="text-destructive">
                <Trash2 className="size-4" />
              </Button>
            </form>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}
