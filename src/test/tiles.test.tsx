import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { Tiles } from "../components/court/CourtPreview";

it("leaves the row open-ended until the length is known", () => {
  const { container, rerender } = render(<Tiles prefix="T" revealedIndex={2} secret="TEACHER" />);
  expect(container.textContent).toBe("TA…");
  expect(container.querySelectorAll(".letter-tile")).toHaveLength(3);
  expect(screen.getByRole("img").getAttribute("aria-label")).toBe(
    "Discovered letters: T, blank, A. Length hidden",
  );
  rerender(<Tiles prefix="T" revealedIndex={2} secret="TEACHER" lengthKnown />);
  expect(container.textContent).toBe("TA");
  expect(container.querySelectorAll(".letter-tile")).toHaveLength(7);
  rerender(<Tiles prefix="TEAC" revealedIndex={2} secret="TEACHER" />);
  expect(container.textContent).toBe("TEAC");
});
