import { describe, expect, it } from "vitest";
import * as XLSX from "xlsx";
import { buildFeedbackWorkbook } from "@/lib/feedback-export";

describe("buildFeedbackWorkbook", () => {
  it("creates the original XLSX report columns and usefulness percentage", () => {
    const output = buildFeedbackWorkbook([{ questionId: "schedule", upCount: 2, downCount: 1 }]);
    expect(output).not.toBeNull();
    const workbook = XLSX.read(output!, { type: "array" });
    expect(workbook.SheetNames).toEqual(["Статистика ответов"]);
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(workbook.Sheets["Статистика ответов"]!);
    expect(rows[0]?.["ID Вопроса"]).toBe("schedule");
    expect(rows[0]?.["Всего оценок"]).toBe(3);
    expect(rows[0]?.["Процент полезности"]).toBe("66%");
  });

  it("returns no workbook when there are no votes", () => {
    expect(buildFeedbackWorkbook([{ questionId: "schedule", upCount: 0, downCount: 0 }])).toBeNull();
  });
});
