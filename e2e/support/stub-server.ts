import { createServer } from "node:http";

import { REGS } from "./data";

const PORT = 3002;

function json(body: unknown) {
	return JSON.stringify(body);
}

function dvlaBody(registrationNumber: string) {
	return {
		registrationNumber,
		make: "VAUXHALL",
		colour: "Silver",
		fuelType: "PETROL",
		engineCapacity: 1398,
		yearOfManufacture: 2016,
		taxStatus: "Taxed",
		motStatus: "Valid",
		markedForExport: false,
	};
}

function motBody(registration: string) {
	return {
		registration,
		make: "VAUXHALL",
		model: "Astra",
		hasOutstandingRecall: "No",
		motTests: [],
	};
}

async function readBody(stream: NodeJS.ReadableStream) {
	const chunks: Buffer[] = [];
	for await (const chunk of stream) {
		chunks.push(Buffer.from(chunk));
	}
	return Buffer.concat(chunks).toString("utf8");
}

const server = createServer(async (req, res) => {
	try {
		const url = new URL(req.url ?? "/", `http://localhost:${PORT}`);
		res.setHeader("content-type", "application/json");

		if (req.method === "POST" && url.pathname === "/token") {
			res.writeHead(200);
			res.end(json({ access_token: "stub-token", expires_in: 3600 }));
			return;
		}

		if (req.method === "POST" && url.pathname === "/dvla") {
			const raw = await readBody(req);
			const parsed = JSON.parse(raw || "{}") as {
				registrationNumber?: string;
			};
			const reg = parsed.registrationNumber ?? "";

			if (reg === REGS.notFound) {
				res.writeHead(404);
				res.end(json({ errors: [{ status: "404", title: "Not Found" }] }));
				return;
			}

			res.writeHead(200);
			res.end(json(dvlaBody(reg)));
			return;
		}

		const motMatch = url.pathname.match(
			/^\/mot\/v1\/trade\/vehicles\/registration\/(.+)$/,
		);
		if (req.method === "GET" && motMatch?.[1]) {
			const reg = decodeURIComponent(motMatch[1]);

			if (reg === REGS.motFail) {
				res.writeHead(500);
				res.end(json({ message: "stub failure" }));
				return;
			}

			res.writeHead(200);
			res.end(json(motBody(reg)));
			return;
		}

		res.writeHead(404);
		res.end(
			json({ message: `No stub route for ${req.method} ${url.pathname}` }),
		);
	} catch (error) {
		res.writeHead(500);
		res.end(json({ message: `stub server error: ${String(error)}` }));
	}
});

server.listen(PORT, () => {
	process.stdout.write(`stub server listening on http://localhost:${PORT}\n`);
});
