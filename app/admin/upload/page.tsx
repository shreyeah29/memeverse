"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Upload, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { GlassCard } from "@/components/glass-card";
import { createMemeTemplate } from "@/actions/meme";
import { LANGUAGES } from "@/lib/constants";
import { toast } from "sonner";

export default function UploadPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string>("");

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setPreview(result);
      setImageBase64(result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    formData.set("image", imageBase64);

    try {
      await createMemeTemplate(formData);
      toast.success("Meme template uploaded!");
      router.push("/admin/templates");
    } catch {
      toast.error("Upload failed. Check your database and Cloudinary config.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold">Upload Meme Template</h1>
      <p className="mt-2 text-muted-foreground">
        Upload an image and add metadata for semantic search
      </p>

      <form onSubmit={handleSubmit} className="mt-8 max-w-2xl space-y-6">
        <GlassCard>
          <Label htmlFor="image">Meme Image</Label>
          <div className="mt-2">
            {preview ? (
              <div className="relative">
                <img src={preview} alt="Preview" className="max-h-64 rounded-xl object-contain" />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-2"
                  onClick={() => { setPreview(null); setImageBase64(""); }}
                >
                  Remove
                </Button>
              </div>
            ) : (
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-white/10 p-12 transition-colors hover:border-purple-500/50">
                <Upload className="size-8 text-muted-foreground" />
                <span className="mt-2 text-sm text-muted-foreground">
                  Click to upload or drag and drop
                </span>
                <input
                  id="image"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageChange}
                />
              </label>
            )}
          </div>
        </GlassCard>

        <GlassCard className="space-y-4">
          <div>
            <Label htmlFor="title">Title</Label>
            <Input id="title" name="title" required placeholder="Brahmanandam Waiting" className="mt-1" />
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              name="description"
              required
              placeholder="Classic waiting meme when someone says they'll come in 5 minutes..."
              className="mt-1"
              rows={3}
            />
          </div>

          <div>
            <Label htmlFor="language">Language</Label>
            <Select name="language" defaultValue="telugu">
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LANGUAGES.map((lang) => (
                  <SelectItem key={lang.value} value={lang.value}>
                    {lang.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="actorId">Actor ID (optional)</Label>
            <Input id="actorId" name="actorId" placeholder="Actor ID from admin" className="mt-1" />
          </div>

          <div>
            <Label htmlFor="movieId">Movie ID (optional)</Label>
            <Input id="movieId" name="movieId" placeholder="Movie ID from admin" className="mt-1" />
          </div>
        </GlassCard>

        <Button type="submit" disabled={loading || !imageBase64} className="bg-purple-600 hover:bg-purple-700">
          {loading ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
          Upload Template
        </Button>
      </form>
    </div>
  );
}
