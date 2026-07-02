import { getMemeTemplates, deleteMemeTemplateAction } from "@/actions/meme";
import { GlassCard } from "@/components/glass-card";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Trash2 } from "lucide-react";
import Link from "next/link";

export default async function TemplatesPage() {
  const templates = await getMemeTemplates();

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Meme Templates</h1>
          <p className="mt-2 text-muted-foreground">{templates.length} templates</p>
        </div>
        <Link href="/admin/upload" className={buttonVariants({ className: "bg-purple-600 hover:bg-purple-700" })}>
          Upload New
        </Link>
      </div>

      <div className="mt-8 space-y-3">
        {templates.length === 0 ? (
          <GlassCard className="text-center py-12">
            <p className="text-muted-foreground">No templates yet. Upload your first meme!</p>
            <Link href="/admin/upload" className={buttonVariants({ className: "mt-4 bg-purple-600 hover:bg-purple-700" })}>
              Upload Meme
            </Link>
          </GlassCard>
        ) : (
          templates.map((template) => (
            <GlassCard key={template.id} className="flex items-center gap-4 p-4">
              {template.imageUrl && (
                <img
                  src={template.imageUrl}
                  alt={template.title}
                  className="size-16 rounded-lg object-cover"
                />
              )}
              <div className="flex-1">
                <h3 className="font-semibold">{template.title}</h3>
                <p className="text-sm text-muted-foreground line-clamp-1">
                  {template.description}
                </p>
                <div className="mt-1 flex gap-2">
                  <Badge variant="secondary">{template.language}</Badge>
                  {template.actor && (
                    <Badge variant="outline">{template.actor.name}</Badge>
                  )}
                </div>
              </div>
              <form action={deleteMemeTemplateAction}>
                <input type="hidden" name="id" value={template.id} />
                <Button type="submit" variant="ghost" size="icon" className="text-destructive">
                  <Trash2 className="size-4" />
                </Button>
              </form>
            </GlassCard>
          ))
        )}
      </div>
    </div>
  );
}
