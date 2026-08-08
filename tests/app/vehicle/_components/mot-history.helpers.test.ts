import { describe, expect, it } from "vitest";

import {
	buildMileagePoints,
	countAdvisories,
	countCritical,
	getDefects,
	groupDefectsBySeverity,
	summariseTests,
} from "~/app/vehicle/_components/mot-history.helpers";
import type { Defect, MotApiTest } from "~/server/api/clients/mot";

function dvsaTest(overrides: Partial<MotApiTest> = {}): MotApiTest {
	return {
		dataSource: "DVSA",
		completedDate: "2024-03-14T10:22:00.000Z",
		testResult: "PASSED",
		odometerValue: "48210",
		odometerUnit: "MI",
		odometerResultType: "READ",
		defects: [],
		...overrides,
	} as MotApiTest;
}

function defect(type: string, overrides: Partial<Defect> = {}): Defect {
	return { text: `${type} defect`, type, dangerous: false, ...overrides };
}

describe("getDefects", () => {
	it("returns the defects of a DVSA test", () => {
		const defects = [defect("MAJOR")];
		expect(getDefects(dvsaTest({ defects }))).toEqual(defects);
	});

	it("returns an empty array when defects are null", () => {
		expect(getDefects(dvsaTest({ defects: null }))).toEqual([]);
	});

	it("returns an empty array for a DVA NI test, which has no defects field", () => {
		const niTest = {
			dataSource: "DVA NI",
			completedDate: "2024-03-14T10:22:00.000Z",
			testResult: "PASSED",
			odometerResultType: "READ",
		} as MotApiTest;

		expect(getDefects(niTest)).toEqual([]);
	});
});

describe("groupDefectsBySeverity", () => {
	it("returns an empty array when there are no defects", () => {
		expect(groupDefectsBySeverity([])).toEqual([]);
	});

	it("orders groups by severity, not by input order", () => {
		const grouped = groupDefectsBySeverity([
			defect("ADVISORY"),
			defect("DANGEROUS"),
			defect("MINOR"),
			defect("FAIL"),
			defect("MAJOR"),
		]);

		expect(grouped.map((group) => group.severity)).toEqual([
			"DANGEROUS",
			"FAIL",
			"MAJOR",
			"MINOR",
			"ADVISORY",
		]);
	});

	it("omits severities with no defects", () => {
		const grouped = groupDefectsBySeverity([defect("MINOR")]);

		expect(grouped).toHaveLength(1);
		expect(grouped[0]?.severity).toBe("MINOR");
	});

	it("keeps every defect of the same severity together", () => {
		const grouped = groupDefectsBySeverity([
			defect("MINOR", { text: "first" }),
			defect("MINOR", { text: "second" }),
		]);

		expect(grouped[0]?.defects.map((d) => d.text)).toEqual(["first", "second"]);
	});

	// The API returns types outside the documented list. They are not renderable
	// as a severity group, so grouping drops them — matching prior behaviour.
	it("drops defects with an unrecognised type", () => {
		expect(groupDefectsBySeverity([defect("PRS")])).toEqual([]);
	});

	it("drops defects with no type at all", () => {
		expect(groupDefectsBySeverity([{ text: "untyped" }])).toEqual([]);
	});
});

describe("countCritical", () => {
	it("counts dangerous, fail and major defects", () => {
		expect(
			countCritical([defect("DANGEROUS"), defect("FAIL"), defect("MAJOR")]),
		).toBe(3);
	});

	it("ignores minor and advisory defects", () => {
		expect(countCritical([defect("MINOR"), defect("ADVISORY")])).toBe(0);
	});

	it("ignores an untyped defect", () => {
		expect(countCritical([{ text: "untyped" }])).toBe(0);
	});
});

describe("countAdvisories", () => {
	it("counts only advisories", () => {
		expect(
			countAdvisories([
				defect("ADVISORY"),
				defect("ADVISORY"),
				defect("MAJOR"),
			]),
		).toBe(2);
	});
});

describe("summariseTests", () => {
	it("reports a null pass rate when there are no tests", () => {
		expect(summariseTests([])).toEqual({
			total: 0,
			passed: 0,
			passRate: null,
		});
	});

	it("computes the pass rate", () => {
		const tests = [
			dvsaTest({ testResult: "PASSED" }),
			dvsaTest({ testResult: "PASSED" }),
			dvsaTest({ testResult: "PASSED" }),
			dvsaTest({ testResult: "FAILED" }),
		];

		expect(summariseTests(tests)).toEqual({
			total: 4,
			passed: 3,
			passRate: 75,
		});
	});

	it("rounds the pass rate to a whole percentage", () => {
		const tests = [
			dvsaTest({ testResult: "PASSED" }),
			dvsaTest({ testResult: "PASSED" }),
			dvsaTest({ testResult: "FAILED" }),
		];

		expect(summariseTests(tests).passRate).toBe(67);
	});
});

describe("buildMileagePoints", () => {
	// The API returns tests newest-first; the chart needs them oldest-first.
	it("reverses the API order into chronological order", () => {
		const points = buildMileagePoints([
			dvsaTest({ completedDate: "2024-03-14", odometerValue: "48210" }),
			dvsaTest({ completedDate: "2023-03-10", odometerValue: "36100" }),
			dvsaTest({ completedDate: "2022-03-08", odometerValue: "22400" }),
		]);

		expect(points.map((point) => point.mileage)).toEqual([22400, 36100, 48210]);
	});

	it("labels each point with the month and year", () => {
		const points = buildMileagePoints([
			dvsaTest({ completedDate: "2024-03-14T10:22:00.000Z" }),
			dvsaTest({ completedDate: "2023-11-02T14:30:00.000Z" }),
		]);

		expect(points.map((point) => point.label)).toEqual([
			"Nov 2023",
			"Mar 2024",
		]);
	});

	it("formats timestamp labels using UTC components without timezone shift", () => {
		const points = buildMileagePoints([
			dvsaTest({ completedDate: "2024-02-01T00:01:00.000Z" }),
			dvsaTest({ completedDate: "2024-01-31T23:59:00.000Z" }),
		]);

		expect(points.map((point) => point.label)).toEqual([
			"Jan 2024",
			"Feb 2024",
		]);
	});

	it("leaves the first point's increase null", () => {
		const points = buildMileagePoints([
			dvsaTest({ completedDate: "2023-03-10", odometerValue: "36100" }),
		]);

		expect(points[0]?.increase).toBeNull();
	});

	it("carries the increase over the previous reading", () => {
		const points = buildMileagePoints([
			dvsaTest({ completedDate: "2024-03-14", odometerValue: "48210" }),
			dvsaTest({ completedDate: "2023-03-10", odometerValue: "36100" }),
		]);

		expect(points[1]?.increase).toBe(12110);
	});

	// Happens in real data when an odometer is replaced or the vehicle is clocked.
	it("reports a negative increase when a reading goes backwards", () => {
		const points = buildMileagePoints([
			dvsaTest({ completedDate: "2024-03-14", odometerValue: "20000" }),
			dvsaTest({ completedDate: "2023-03-10", odometerValue: "36100" }),
		]);

		expect(points[1]?.increase).toBe(-16100);
	});

	it("skips tests whose odometer was not read", () => {
		const points = buildMileagePoints([
			dvsaTest({ odometerResultType: "UNREADABLE", odometerValue: "1" }),
			dvsaTest({ odometerResultType: "NO_ODOMETER", odometerValue: "2" }),
			dvsaTest({ odometerResultType: "READ", odometerValue: "36100" }),
		]);

		expect(points).toHaveLength(1);
		expect(points[0]?.mileage).toBe(36100);
	});

	it("skips a read with no recorded value", () => {
		const points = buildMileagePoints([
			dvsaTest({ odometerResultType: "READ", odometerValue: null }),
		]);

		expect(points).toEqual([]);
	});

	it("reports kilometres when that is the recorded unit", () => {
		const points = buildMileagePoints([dvsaTest({ odometerUnit: "KM" })]);

		expect(points[0]?.unit).toBe("km");
	});

	it("defaults the unit to miles", () => {
		const points = buildMileagePoints([dvsaTest({ odometerUnit: null })]);

		expect(points[0]?.unit).toBe("miles");
	});

	it("returns an empty array for no tests", () => {
		expect(buildMileagePoints([])).toEqual([]);
	});
});
