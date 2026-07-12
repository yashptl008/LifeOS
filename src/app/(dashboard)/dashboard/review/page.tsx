import type { Metadata } from "next";
import { getCurrentWeekReview, getWeeklyReviews } from "@/actions/review.actions";
import { ReviewPageClient } from "@/components/review/ReviewPageClient";

export const metadata: Metadata = { title: "Weekly Review | LifeOS" };

export default async function ReviewPage() {
  const [currentReview, history] = await Promise.all([
    getCurrentWeekReview(),
    getWeeklyReviews(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Weekly Review</h1>
        <p className="text-text-muted text-sm mt-0.5">
          Reflect, celebrate, and plan for the week ahead
        </p>
      </div>

      <ReviewPageClient
        currentReview={currentReview}
        history={history}
      />
    </div>
  );
}
