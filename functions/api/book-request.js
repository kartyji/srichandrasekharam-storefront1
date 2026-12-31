export async function onRequestPost({ request, env }) {
  const contentType = request.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) return json({ error: "Invalid request." }, 415);

  let body;
  try { body = await request.json(); }
  catch { return json({ error: "Invalid request." }, 400); }

  if (typeof body.website === "string" && body.website.trim()) return json({ ok: true });

  const bookId = clean(body.bookId, 80);
  const bookTitle = clean(body.bookTitle, 200);
  const mobile = clean(body.mobile, 30);
  const email = clean(body.email, 254).toLowerCase();
  if (!bookId || !bookTitle || mobile.replace(/\D/g, "").length < 8 || mobile.length > 30 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json({ error: "Please check the book and contact details." }, 400);
  }

  if (!env.FEEDBACK_DB || !env.RESEND_API_KEY || !env.BOOK_REQUEST_FROM || !env.BOOK_REQUEST_TO) {
    return json({ error: "Email notification is not configured." }, 503);
  }

  const textBody = [
    "A new digital book request has been received.",
    "",
    "Book: " + bookTitle + " (" + bookId + ")",
    "Reader mobile / WhatsApp: " + mobile,
    "Reader email: " + email,
    "",
    "Please contact the reader with payment options. Verify payment manually before sending the PDF."
  ].join("\n");

  try {
    const mailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + env.RESEND_API_KEY,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: env.BOOK_REQUEST_FROM,
        to: [env.BOOK_REQUEST_TO],
        subject: "New digital book request: " + bookTitle,
        text: textBody
      })
    });
    if (!mailResponse.ok) return json({ error: "Could not send the request notification. Please try again later." }, 502);

    await env.FEEDBACK_DB.prepare(
      "INSERT INTO book_requests (book_id, book_title, mobile, email) VALUES (?, ?, ?, ?)"
    ).bind(bookId, bookTitle, mobile, email).run();

    return json({ ok: true }, 201);
  } catch {
    return json({ error: "Could not submit the request. Please try again later." }, 500);
  }
}

function clean(value, max) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store"
    }
  });
}
