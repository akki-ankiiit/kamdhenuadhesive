import { validate } from "@/van/booking";

export async function POST(request: Request) {
  const invalid = () => Response.json({ received: false }, { status: 400 });
  if (
    !request.headers.get("content-type")?.startsWith("application/json") ||
    Number(request.headers.get("content-length")) > 16384
  )
    return invalid();
  const payload = await request.json().catch(() => null);
  if (!payload) return invalid();
  const { data, errors } = validate(payload);
  if (Object.keys(errors).length)
    return Response.json({ received: false, errors }, { status: 422 });
  const endpoint = process.env.SITE_VISIT_ENDPOINT;
  const token = process.env.SITE_VISIT_TOKEN;
  if (!endpoint) return Response.json({ received: false }, { status: 503 });
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ ...data, timeZone: "Asia/Kolkata" }),
      redirect: "error",
      signal: AbortSignal.timeout(10000),
      cache: "no-store",
    });
    if (response.ok && (await response.json())?.received === true)
      return Response.json({ received: true });
  } catch {
    /* A missing acknowledgement is never a successful booking. */
  }
  return Response.json({ received: false }, { status: 502 });
}
