import { describe, expect, it } from "vitest";
import { findBestQuestion } from "@/lib/question-search";

describe("findBestQuestion", () => {
  it("matches an original question without its final punctuation", () => {
    const match = findBestQuestion("Как узнать свое расписание на завтра/на неделю");
    expect(match?.id).toBe("schedule");
  });

  it("does not force a match for an unrelated question", () => {
    expect(findBestQuestion("Где можно получить визу в консульстве?")).toBeNull();
  });
});
