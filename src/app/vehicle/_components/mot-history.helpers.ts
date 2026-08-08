import type { Defect, MotApiTest } from "~/server/api/clients/mot";

export const SEVERITY_ORDER = [
	"DANGEROUS",
	"FAIL",
	"MAJOR",
	"MINOR",
	"ADVISORY",
	"NON SPECIFIC",
	"USER ENTERED",
	"SYSTEM GENERATED",
] as const;

export type DefectType = (typeof SEVERITY_ORDER)[number];

const CRITICAL_TYPES: readonly string[] = ["DANGEROUS", "FAIL", "MAJOR"];

export type DefectGroup = { severity: DefectType; defects: Defect[] };

export type MileagePoint = {
	label: string;
	mileage: number;
	unit: "km" | "miles";
	increase: number | null;
};

// Only DVSA and CVS tests carry defects; DVA NI has no such field.
export function getDefects(test: MotApiTest): Defect[] {
	return "defects" in test && Array.isArray(test.defects) ? test.defects : [];
}

// Returns an array rather than a record so the display order is part of the
// contract instead of relying on object key insertion order. Defect types
// outside SEVERITY_ORDER have no group to render in and are dropped.
export function groupDefectsBySeverity(defects: Defect[]): DefectGroup[] {
	const groups: DefectGroup[] = [];

	for (const severity of SEVERITY_ORDER) {
		const matching = defects.filter((defect) => defect.type === severity);
		if (matching.length > 0) {
			groups.push({ severity, defects: matching });
		}
	}

	return groups;
}

export function countCritical(defects: Defect[]) {
	return defects.filter(
		(defect) => defect.type != null && CRITICAL_TYPES.includes(defect.type),
	).length;
}

export function countAdvisories(defects: Defect[]) {
	return defects.filter((defect) => defect.type === "ADVISORY").length;
}

export function summariseTests(tests: MotApiTest[]) {
	const total = tests.length;
	const passed = tests.filter((test) => test.testResult === "PASSED").length;

	return {
		total,
		passed,
		passRate: total > 0 ? Math.round((passed / total) * 100) : null,
	};
}

// The API returns tests newest-first, so they are reversed for the chart.
export function buildMileagePoints(tests: MotApiTest[]): MileagePoint[] {
	const readings = tests
		.slice()
		.reverse()
		.filter(
			(test) =>
				test.odometerResultType === "READ" && test.odometerValue != null,
		)
		.map((test) => ({
			label: new Date(test.completedDate).toLocaleDateString("en-GB", {
				month: "short",
				year: "numeric",
			}),
			mileage: Number(test.odometerValue),
			unit: test.odometerUnit === "KM" ? ("km" as const) : ("miles" as const),
		}));

	return readings.map((reading, index) => ({
		...reading,
		increase:
			index === 0
				? null
				: reading.mileage - (readings[index - 1]?.mileage ?? 0),
	}));
}
