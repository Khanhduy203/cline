import { describe, expect, it } from "vitest";
import { getNextCronTime } from "./scheduler";

describe("hub scheduler cron helpers", () => {
	it("computes the next matching cron timestamp", () => {
		const after = new Date(2026, 3, 21, 10, 3, 12).getTime();
		const next = getNextCronTime("*/15 * * * *", after);
		expect(next).toBe(new Date(2026, 3, 21, 10, 15, 0).getTime());
	});

	it("matches either day field when both day-of-month and day-of-week are restricted", () => {
		// Standard cron semantics: `0 9 1 * MON` runs on the 1st and on
		// every Monday, not only when the 1st is a Monday.
		const after = new Date(2026, 3, 21, 10, 0).getTime(); // Tue Apr 21
		expect(getNextCronTime("0 9 1 * MON", after)).toBe(
			new Date(2026, 3, 27, 9, 0).getTime(), // Mon Apr 27
		);
		// After that Monday, the 1st of May matches next.
		expect(
			getNextCronTime("0 9 1 * MON", new Date(2026, 3, 27, 9, 0).getTime()),
		).toBe(new Date(2026, 4, 1, 9, 0).getTime());
	});

	it("matches either day field in an explicit timezone", () => {
		const after = Date.parse("2026-04-21T15:30:00.000Z");
		expect(getNextCronTime("0 9 1 * MON", after, "America/New_York")).toBe(
			Date.parse("2026-04-27T13:00:00.000Z"),
		);
	});

	it("keeps single-restricted day fields deciding alone", () => {
		const after = new Date(2026, 3, 21, 10, 0).getTime();
		expect(getNextCronTime("0 9 1 * *", after)).toBe(
			new Date(2026, 4, 1, 9, 0).getTime(),
		);
		expect(getNextCronTime("0 9 * * MON", after)).toBe(
			new Date(2026, 3, 27, 9, 0).getTime(),
		);
	});

	it("computes the next matching cron timestamp in an explicit timezone", () => {
		const after = Date.parse("2026-04-21T15:30:00.000Z");
		const next = getNextCronTime("0 9 * * *", after, "America/New_York");
		expect(next).toBe(Date.parse("2026-04-22T13:00:00.000Z"));
	});
});
