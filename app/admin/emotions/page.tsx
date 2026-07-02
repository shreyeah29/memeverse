import { getEmotionsAdmin, createEmotion, deleteEmotion } from "@/actions/emotion";
import { GlassCard } from "@/components/glass-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Trash2 } from "lucide-react";

export default async function EmotionsPage() {
  const emotions = await getEmotionsAdmin();

  return (
    <div>
      <h1 className="text-3xl font-bold">Emotions</h1>
      <p className="mt-2 text-muted-foreground">Manage emotion categories</p>

      <GlassCard className="mt-8 max-w-md">
        <form action={createEmotion} className="space-y-4">
          <div>
            <Label htmlFor="name">Emotion Name</Label>
            <Input id="name" name="name" required placeholder="Savage" className="mt-1" />
          </div>
          <div>
            <Label htmlFor="color">Color (hex)</Label>
            <Input id="color" name="color" placeholder="#a855f7" className="mt-1" />
          </div>
          <Button type="submit" className="bg-purple-600 hover:bg-purple-700">
            Add Emotion
          </Button>
        </form>
      </GlassCard>

      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {emotions.map((emotion) => (
          <GlassCard key={emotion.id} className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <div
                className="size-4 rounded-full"
                style={{ backgroundColor: emotion.color || "#a855f7" }}
              />
              <span className="font-medium capitalize">{emotion.name}</span>
            </div>
            <form
              action={async () => {
                "use server";
                await deleteEmotion(emotion.id);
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
