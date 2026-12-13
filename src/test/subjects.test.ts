import { describe, expect, it } from "vitest";
import { GRADES, subjectsForGrade } from "@/lib/trace-r";

describe("cross-discipline lesson configuration", () => {
  it.each(GRADES)(
    "offers Science, Mathematics, English and Social Studies in Grade %s",
    (grade) => {
      expect(subjectsForGrade(grade)).toEqual(
        expect.arrayContaining(["General Science", "Mathematics", "English", "Social Studies"]),
      );
    },
  );
});
