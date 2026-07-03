"use client";

import { useState } from "react";
import {
  approveCollectedMeme,
  rejectCollectedMeme,
  bulkApproveCollectedMemes,
} from "@/actions/collector";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import type { CollectedMeme } from "@prisma/client";

type ReviewItem = CollectedMeme & {
  job: { source: string; id: string };
};

export function ReviewQueue({ initialItems }: { initialItems: ReviewItem[] }) {
  const [items, setItems] = useState(initialItems);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [editing, setEditing] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({
    actorName: "",
    movieName: "",
    description: "",
    emotions: "",
    situations: "",
    tags: "",
  });

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleApprove = async (id: string) => {
    try {
      const overrides = editing === id ? {
        actorName: editForm.actorName || undefined,
        movieName: editForm.movieName || undefined,
        description: editForm.description || undefined,
        emotions: editForm.emotions.split(",").map((s) => s.trim()).filter(Boolean),
        situations: editForm.situations.split(",").map((s) => s.trim()).filter(Boolean),
        tags: editForm.tags.split(",").map((s) => s.trim()).filter(Boolean),
      } : undefined;

      await approveCollectedMeme(id, overrides);
      setItems((prev) => prev.filter((i) => i.id !== id));
      setSelected((prev) => { const n = new Set(prev); n.delete(id); return n; });
      toast.success("Approved and published");
    } catch {
      toast.error("Approve failed");
    }
  };

  const handleReject = async (id: string) => {
    try {
      await rejectCollectedMeme(id);
      setItems((prev) => prev.filter((i) => i.id !== id));
      toast.success("Rejected");
    } catch {
      toast.error("Reject failed");
    }
  };

  const handleBulkApprove = async () => {
    if (selected.size === 0) return;
    const results = await bulkApproveCollectedMemes([...selected]);
    const approved = results.filter((r) => r.success).map((r) => r.id);
    setItems((prev) => prev.filter((i) => !approved.includes(i.id)));
    setSelected(new Set());
    toast.success(`Approved ${approved.length} memes`);
  };

  const startEdit = (item: ReviewItem) => {
    setEditing(item.id);
    setEditForm({
      actorName: item.actorName || "",
      movieName: item.movieName || "",
      description: item.description || "",
      emotions: item.emotions.join(", "),
      situations: item.situations.join(", "),
      tags: item.tags.join(", "),
    });
  };

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-white/10 p-12 text-center text-muted-foreground">
        No memes awaiting review
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {selected.size > 0 && (
        <div className="flex items-center gap-3 rounded-lg border border-purple-500/30 bg-purple-500/10 px-4 py-3">
          <span className="text-sm">{selected.size} selected</span>
          <Button size="sm" onClick={handleBulkApprove} className="bg-purple-600 hover:bg-purple-700">
            Bulk Approve
          </Button>
        </div>
      )}

      {items.map((item) => (
        <div key={item.id} className="rounded-xl border border-white/10 bg-zinc-900/50 p-4">
          <div className="flex gap-4">
            <input
              type="checkbox"
              checked={selected.has(item.id)}
              onChange={() => toggleSelect(item.id)}
              className="mt-2 size-4 rounded border-white/20"
            />

            {item.imageUrl && (
              <img
                src={item.imageUrl}
                alt="Meme"
                className="size-32 shrink-0 rounded-lg object-cover"
              />
            )}

            <div className="min-w-0 flex-1 space-y-3">
              {editing === item.id ? (
                <div className="grid gap-2 sm:grid-cols-2">
                  <Input placeholder="Actor" value={editForm.actorName} onChange={(e) => setEditForm({ ...editForm, actorName: e.target.value })} />
                  <Input placeholder="Movie" value={editForm.movieName} onChange={(e) => setEditForm({ ...editForm, movieName: e.target.value })} />
                  <Textarea placeholder="Description" value={editForm.description} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} className="sm:col-span-2" rows={2} />
                  <Input placeholder="Emotions (comma separated)" value={editForm.emotions} onChange={(e) => setEditForm({ ...editForm, emotions: e.target.value })} className="sm:col-span-2" />
                  <Input placeholder="Situations (comma separated)" value={editForm.situations} onChange={(e) => setEditForm({ ...editForm, situations: e.target.value })} className="sm:col-span-2" />
                  <Input placeholder="Tags (comma separated)" value={editForm.tags} onChange={(e) => setEditForm({ ...editForm, tags: e.target.value })} className="sm:col-span-2" />
                </div>
              ) : (
                <>
                  <p className="text-sm">{item.description || "No description"}</p>
                  <div className="flex flex-wrap gap-2">
                    {item.actorName && <Badge variant="secondary">{item.actorName}</Badge>}
                    {item.movieName && <Badge variant="outline">{item.movieName}</Badge>}
                    <Badge variant="outline">{(item.confidenceScore ?? 0).toFixed(2)} confidence</Badge>
                    <Badge variant="outline">{item.job.source}</Badge>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {item.emotions.map((e) => <Badge key={e} className="text-xs">{e}</Badge>)}
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {item.situations.slice(0, 3).map((s) => (
                      <span key={s} className="text-xs text-muted-foreground">• {s}</span>
                    ))}
                  </div>
                </>
              )}

              <div className="flex gap-2">
                <Button size="sm" onClick={() => handleApprove(item.id)} className="bg-green-600 hover:bg-green-700">
                  Approve
                </Button>
                <Button size="sm" variant="outline" onClick={() => editing === item.id ? setEditing(null) : startEdit(item)}>
                  {editing === item.id ? "Cancel Edit" : "Edit"}
                </Button>
                <Button size="sm" variant="destructive" onClick={() => handleReject(item.id)}>
                  Reject
                </Button>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
