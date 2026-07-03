import { getPendingReviewMemes } from "@/actions/collector";
import { ReviewQueue } from "@/components/admin/review-queue";

export default async function ReviewPage() {
  let items: Awaited<ReturnType<typeof getPendingReviewMemes>>["items"] = [];
  let total = 0;

  try {
    const data = await getPendingReviewMemes(1, 50);
    items = data.items;
    total = data.total;
  } catch {
    items = [];
  }

  return (
    <div>
      <h1 className="text-3xl font-bold">Review Queue</h1>
      <p className="mt-2 text-muted-foreground">
        {total} meme{total !== 1 ? "s" : ""} awaiting approval before publishing
      </p>

      <div className="mt-8">
        <ReviewQueue initialItems={items} />
      </div>
    </div>
  );
}
