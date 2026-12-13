import { Category } from "../config";

const CATEGORY_BG: Record<Category, string> = {
  concert: "bg-pink",
  theatre: "bg-orange",
  sports: "bg-blue",
  conference: "bg-olive",
};

export function PosterArt({ category }: { category: Category }) {
  return (
    <div
      className={`${CATEGORY_BG[category]} relative flex h-44 w-full items-center justify-center overflow-hidden rounded-xl border border-ink/40`}
      aria-hidden="true"
    >
      {category === "concert" && (
        <svg viewBox="0 0 120 120" className="h-28 w-28 text-ink">
          <circle cx="60" cy="60" r="44" fill="none" stroke="currentColor" strokeWidth="3" />
          <circle cx="60" cy="60" r="24" fill="none" stroke="currentColor" strokeWidth="3" />
          <circle cx="60" cy="60" r="8" fill="currentColor" />
        </svg>
      )}
      {category === "theatre" && (
        <svg viewBox="0 0 120 120" className="h-28 w-28 text-ink">
          <rect x="20" y="24" width="36" height="72" rx="4" fill="none" stroke="currentColor" strokeWidth="3" />
          <rect x="64" y="24" width="36" height="72" rx="4" fill="currentColor" />
        </svg>
      )}
      {category === "sports" && (
        <svg viewBox="0 0 120 120" className="h-28 w-28 text-ink">
          <polygon points="60,14 104,60 60,106 16,60" fill="none" stroke="currentColor" strokeWidth="3" />
          <circle cx="60" cy="60" r="14" fill="currentColor" />
        </svg>
      )}
      {category === "conference" && (
        <svg viewBox="0 0 120 120" className="h-28 w-28 text-ink">
          <rect x="20" y="20" width="34" height="34" fill="currentColor" />
          <rect x="66" y="20" width="34" height="34" fill="none" stroke="currentColor" strokeWidth="3" />
          <rect x="20" y="66" width="80" height="34" fill="none" stroke="currentColor" strokeWidth="3" />
        </svg>
      )}
    </div>
  );
}
