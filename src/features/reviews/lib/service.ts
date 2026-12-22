import { type LocationReviews } from "@/features/reviews/types";

const AVATAR_COLORS = [
  "#ee7a3a",
  "#5db86f",
  "#3a8fd9",
  "#d8553e",
  "#7b5cd4",
  "#2db5a3",
  "#b94a14",
];

export function getAvatarColor(name: string): string {
  const code = [...name].reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return AVATAR_COLORS[code % AVATAR_COLORS.length];
}

// A branch that failed to load is left out, so the others still render.
// When every branch failed there is nothing to show: rethrow for error.tsx.
export function collectLoadedReviews(
  results: PromiseSettledResult<LocationReviews>[],
): LocationReviews[] {
  const loaded = results.flatMap((result) =>
    result.status === "fulfilled" ? [result.value] : [],
  );
  const failed = results.find((result) => result.status === "rejected");
  if (loaded.length === 0 && failed) throw failed.reason;
  return loaded;
}
