import { vi } from "vitest";

export type QueuedResponse = {
	status?: number;
	statusText?: string;
	body?: unknown;
};

export type FetchMock = ReturnType<typeof stubFetch>;

// Queue-based rather than a single mockResolvedValue, because the MOT client
// makes two calls per lookup (token, then history) and each needs its own body.
export function stubFetch(...responses: QueuedResponse[]) {
	const queue = [...responses];

	const mock = vi.fn((input: unknown, _init?: RequestInit) => {
		const next = queue.shift();
		if (!next) {
			throw new Error(
				`Unqueued fetch call to ${String(input)} — the test queued ${responses.length} response(s)`,
			);
		}

		const body = next.body === undefined ? null : JSON.stringify(next.body);
		return Promise.resolve(
			new Response(body, {
				status: next.status ?? 200,
				statusText: next.statusText ?? "",
				headers: { "content-type": "application/json" },
			}),
		);
	});

	vi.stubGlobal("fetch", mock);
	return mock;
}

// Fails loudly instead of returning undefined, so a wrong index is not silently
// asserted against.
export function callAt(mock: FetchMock, index: number) {
	const call = mock.mock.calls[index];
	if (!call) {
		throw new Error(
			`No fetch call at index ${index} — there were ${mock.mock.calls.length}`,
		);
	}

	const [input, init] = call;
	return {
		url: String(input),
		method: init?.method ?? "GET",
		headers: new Headers(init?.headers as HeadersInit | undefined),
		body: init?.body,
	};
}
