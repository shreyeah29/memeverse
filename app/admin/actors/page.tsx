import { getActors, createActor, deleteActor } from "@/actions/actor";
import { GlassCard } from "@/components/glass-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Trash2 } from "lucide-react";

export default async function ActorsPage() {
  const actors = await getActors();

  return (
    <div>
      <h1 className="text-3xl font-bold">Actors</h1>
      <p className="mt-2 text-muted-foreground">Manage Telugu comedy actors</p>

      <GlassCard className="mt-8 max-w-md">
        <form action={createActor} className="space-y-4">
          <div>
            <Label htmlFor="name">Actor Name</Label>
            <Input id="name" name="name" required placeholder="Brahmanandam" className="mt-1" />
          </div>
          <div>
            <Label htmlFor="imageUrl">Image URL (optional)</Label>
            <Input id="imageUrl" name="imageUrl" placeholder="https://..." className="mt-1" />
          </div>
          <Button type="submit" className="bg-purple-600 hover:bg-purple-700">
            Add Actor
          </Button>
        </form>
      </GlassCard>

      <div className="mt-8 space-y-2">
        {actors.map((actor) => (
          <GlassCard key={actor.id} className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-full bg-purple-500/20 font-bold text-purple-400">
                {actor.name.charAt(0)}
              </div>
              <span className="font-medium">{actor.name}</span>
            </div>
            <form
              action={async () => {
                "use server";
                await deleteActor(actor.id);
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
