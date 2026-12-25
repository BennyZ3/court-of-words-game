import { englishDataset, englishRecommendedTransformers, RegExpMatcher } from "obscenity";
import { collections } from "./word-list";

let matcher: RegExpMatcher | undefined;
const curated = new Set(collections.flat().map(({ word }) => word));
/** Whether text is offensive. The Oracle's own words are always allowed. */
export function offensive(text: string) {
  if (curated.has(text.trim().toUpperCase())) return false;
  matcher ??= new RegExpMatcher({ ...englishDataset.build(), ...englishRecommendedTransformers });
  return matcher.hasMatch(text);
}
