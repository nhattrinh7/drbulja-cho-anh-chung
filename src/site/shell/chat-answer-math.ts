export type ChatTextMathToken =
	| { type: "text"; value: string }
	| { type: "math"; source: string };

function normalizeMathSource(value: string): string {
	return value
		.replaceAll("\\(", "")
		.replaceAll("\\)", "")
		.replaceAll("\\[", "")
		.replaceAll("\\]", "")
		.trim();
}

function findMathEnd(
	value: string,
	openIndex: number,
	openDelimiter: "\\(" | "\\[",
	closeDelimiter: "\\)" | "\\]",
): number | null {
	let depth = 1;
	let cursor = openIndex + openDelimiter.length;

	while (cursor < value.length) {
		const nextOpen = value.indexOf(openDelimiter, cursor);
		const nextClose = value.indexOf(closeDelimiter, cursor);
		if (nextClose === -1) return null;

		if (nextOpen !== -1 && nextOpen < nextClose) {
			depth += 1;
			cursor = nextOpen + openDelimiter.length;
			continue;
		}

		depth -= 1;
		if (depth === 0) return nextClose;
		cursor = nextClose + closeDelimiter.length;
	}

	return null;
}

function tokenizeMath(
	value: string,
	openDelimiter: "\\(" | "\\[",
	closeDelimiter: "\\)" | "\\]",
): ChatTextMathToken[] {
	if (!value.includes(openDelimiter)) return [{ type: "text", value }];

	const tokens: ChatTextMathToken[] = [];
	let cursor = 0;

	while (cursor < value.length) {
		const openIndex = value.indexOf(openDelimiter, cursor);
		if (openIndex === -1) {
			if (cursor < value.length) tokens.push({ type: "text", value: value.slice(cursor) });
			break;
		}

		if (openIndex > cursor) {
			tokens.push({ type: "text", value: value.slice(cursor, openIndex) });
		}

		const closeIndex = findMathEnd(value, openIndex, openDelimiter, closeDelimiter);
		if (closeIndex === null) {
			// Malformed model output must remain visible as normal text rather than
			// swallowing the rest of the assistant answer.
			tokens.push({ type: "text", value: value.slice(openIndex) });
			break;
		}

		const source = normalizeMathSource(
			value.slice(openIndex + openDelimiter.length, closeIndex),
		);
		if (source) tokens.push({ type: "math", source });
		else tokens.push({ type: "text", value: value.slice(openIndex, closeIndex + closeDelimiter.length) });
		cursor = closeIndex + closeDelimiter.length;
	}

	return tokens;
}

export function tokenizeChatInlineMath(value: string): ChatTextMathToken[] {
	return tokenizeMath(value, "\\(", "\\)");
}

export function tokenizeChatDisplayMath(value: string): ChatTextMathToken[] {
	return tokenizeMath(value, "\\[", "\\]");
}
