import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";

export const prerender = false;

const TURNSTILE_VERIFY_URL =
	"https://challenges.cloudflare.com/turnstile/v0/siteverify";

const CONTACT_RECIPIENT = "trinhminhnhat3107@gmail.com";
const CONTACT_FROM = "contact@nhattrinh.dev";
const TURNSTILE_ACTION = "contact";

const TURNSTILE_TEST_SITE_KEY = "1x00000000000000000000AA";

interface TurnstileResult {
	success: boolean;
	challenge_ts?: string;
	hostname?: string;
	action?: string;
	"error-codes"?: string[];
}

function getText(formData: FormData, key: string): string {
	const value = formData.get(key);
	return typeof value === "string" ? value.trim() : "";
}

function isValidEmail(value: string): boolean {
	return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function toSingleLine(value: string): string {
	return value.replace(/[\r\n\t]+/g, " ").trim();
}

function json(
	body: Record<string, unknown>,
	status = 200,
): Response {
	return Response.json(body, {
		status,
		headers: {
			"Cache-Control": "no-store",
		},
	});
}

export const POST: APIRoute = async ({ request }) => {
	let formData: FormData;

	try {
		formData = await request.formData();
	} catch {
		return json(
			{
				ok: false,
				message: "Invalid form data.",
			},
			400,
		);
	}

	const name = getText(formData, "name");
	const phone = getText(formData, "phone");
	const email = getText(formData, "email");
	const message = getText(formData, "message");
	const turnstileToken = getText(
		formData,
		"cf-turnstile-response",
	);

	const emailNotifications = formData.has(
		"email_notifications",
	);

	/*
	 * Never trust browser-side validation alone.
	 */
	if (
		name.length < 1 ||
		name.length > 100 ||
		phone.length > 60 ||
		email.length < 3 ||
		email.length > 120 ||
		!isValidEmail(email) ||
		message.length < 2 ||
		message.length > 5000
	) {
		return json(
			{
				ok: false,
				message: "Please check the form fields and try again.",
			},
			400,
		);
	}

	if (
		!turnstileToken ||
		turnstileToken.length > 2048
	) {
		return json(
			{
				ok: false,
				message: "Please complete the verification.",
			},
			403,
		);
	}

	const expectedHostnames = new Set(
		String(env.TURNSTILE_HOSTNAMES || "")
			.split(",")
			.map((hostname) => hostname.trim())
			.filter(Boolean),
	);

	if (!env.TURNSTILE_SECRET) {
		console.error(
			"[contact] TURNSTILE_SECRET is not configured.",
		);

		return json(
			{
				ok: false,
				message: "Contact form is temporarily unavailable.",
			},
			500,
		);
	}

	if (!env.TURNSTILE_SITE_KEY) {
		console.error(
			"[contact] TURNSTILE_SITE_KEY is not configured.",
		);

		return json(
			{
				ok: false,
				message: "Contact form is temporarily unavailable.",
			},
			500,
		);
	}

	/*
	 * Cloudflare's dummy Turnstile keys intentionally do not return the
	 * configured action and always return example.com as hostname.
	 *
	 * Therefore:
	 * - local dummy key: require success only;
	 * - real production key: require success + action + hostname.
	 */
	const isTurnstileTestMode =
	String(env.TURNSTILE_SITE_KEY) === TURNSTILE_TEST_SITE_KEY;

	if (
		!isTurnstileTestMode &&
		expectedHostnames.size === 0
	) {
		console.error(
			"[contact] TURNSTILE_HOSTNAMES is not configured.",
		);

		return json(
			{
				ok: false,
				message: "Contact form is temporarily unavailable.",
			},
			500,
		);
	}

	const verifyBody = new URLSearchParams({
		secret: env.TURNSTILE_SECRET,
		response: turnstileToken,
	});

	const clientIp =
		request.headers.get("CF-Connecting-IP");

	if (clientIp) {
		verifyBody.set("remoteip", clientIp);
	}

	let turnstileResult: TurnstileResult;

	try {
		const verifyResponse = await fetch(
			TURNSTILE_VERIFY_URL,
			{
				method: "POST",
				headers: {
					"Content-Type":
						"application/x-www-form-urlencoded",
				},
				body: verifyBody,
				signal: AbortSignal.timeout(10_000),
			},
		);

		if (!verifyResponse.ok) {
			throw new Error(
				`Turnstile Siteverify returned ${verifyResponse.status}`,
			);
		}

		turnstileResult =
			(await verifyResponse.json()) as TurnstileResult;
	} catch (error) {
		console.error(
			"[contact] Turnstile verification request failed:",
			error,
		);

		return json(
			{
				ok: false,
				message:
					"Verification failed. Please try again.",
			},
			403,
		);
	}

	if (!turnstileResult.success) {
		console.warn(
			"[contact] Turnstile rejected request:",
			turnstileResult["error-codes"] ?? [],
		);

		return json(
			{
				ok: false,
				message:
					"Verification failed. Please try again.",
			},
			403,
		);
	}

	if (!isTurnstileTestMode) {
		if (
			turnstileResult.action !== TURNSTILE_ACTION
		) {
			console.warn(
				"[contact] Unexpected Turnstile action:",
				turnstileResult.action,
			);

			return json(
				{
					ok: false,
					message:
						"Verification failed. Please try again.",
				},
				403,
			);
		}

		if (
			!turnstileResult.hostname ||
			!expectedHostnames.has(
				turnstileResult.hostname,
			)
		) {
			console.warn(
				"[contact] Unexpected Turnstile hostname:",
				turnstileResult.hostname,
			);

			return json(
				{
					ok: false,
					message:
						"Verification failed. Please try again.",
				},
				403,
			);
		}
	}

	const safeName = toSingleLine(name);

	const mailBody = [
		"New contact submission from Dr Bulja website",
		"",
		`Name: ${name}`,
		`Phone: ${phone || "Not provided"}`,
		`Email: ${email}`,
		`Email notifications preference: ${
			emailNotifications ? "Yes" : "No"
		}`,
		"",
		"Message:",
		message,
	].join("\n");

	try {
		await env.CONTACT_EMAIL.send({
			from: {
				email: CONTACT_FROM,
				name: "Dr Bulja Website",
			},
			to: CONTACT_RECIPIENT,
			replyTo: {
				email,
				name: safeName,
			},
			subject: `[Dr Bulja Contact] Inquiry from ${safeName}`,
			text: mailBody,
		});
	} catch (error) {
		console.error(
			"[contact] Failed to send contact email:",
			error,
		);

		return json(
			{
				ok: false,
				message:
					"We could not send your message. Please try again.",
			},
			500,
		);
	}

	return json({
		ok: true,
		message:
			"Thank you. Your message has been sent.",
	});
};