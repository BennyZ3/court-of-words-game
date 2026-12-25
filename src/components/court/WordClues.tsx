import { categories, type Found } from "@/lib/court/lookup";

/** The clues found for a word the Monarch typed in. They choose the category if it is wrong. */
export function WordClues({
  found,
  category,
  onCategory,
}: {
  found: Found | undefined;
  category: string;
  onCategory: (category: string) => void;
}) {
  return (
    <>
      <p role="status">
        {!found
          ? "Looking for a definition…"
          : found.definition
            ? `Definition: ${found.definition}`
            : "No definition found, so that Decree is left out."}
      </p>
      <label className="selection-prophecy">
        Category clue
        <select
          aria-label="Category clue"
          value={category}
          onChange={(event) => onCategory(event.target.value)}
        >
          <option value="">No category</option>
          {categories.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </label>
    </>
  );
}
