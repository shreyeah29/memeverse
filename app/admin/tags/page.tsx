import { getTags, createTag, deleteTag } from "@/actions/tag";
import { GlassCard } from "@/components/glass-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Trash2 } from "lucide-react";

export default async function TagsPage() {
  const tags = await getTags();

  return (
    <div>
      <h1 className="text-3xl font-bold">Tags</h1>
      <p className="mt-2 text-muted-foreground">Manage meme tags for search</p>

      <GlassCard className="mt-8 max-w-md">
        <form action={createTag} className="space-y-4">
          <div>
            <Label htmlFor="name">Tag Name</Label>
            <Input id="name" name="name" required placeholder="waiting" className="mt-1" />
          </div>
          <Button type="submit" className="bg-purple-600 hover:bg-purple-700">
            Add Tag
          </Button>
        </form>
      </GlassCard>

      <div className="mt-8 flex flex-wrap gap-2">
        {tags.map((tag) => (
          <GlassCard key={tag.id} className="flex items-center gap-2 px-4 py-2">
            <Badge variant="secondary">{tag.name}</Badge>
            <form
              action={async () => {
                "use server";
                await deleteTag(tag.id);
              }}
            >
              <Button type="submit" variant="ghost" size="icon" className="size-6 text-destructive">
                <Trash2 className="size-3" />
              </Button>
            </form>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}
