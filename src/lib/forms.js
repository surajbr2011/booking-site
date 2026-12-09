// Contact and enquiry forms.
// - On MilesWeb (or any PHP host): posted to /contact.php, which emails the resort.
// - On Netlify preview sites (*.netlify.app): Netlify Forms (public/__forms.html).
export async function submitForm(formName, fields) {
  const onNetlify = typeof window !== "undefined" && window.location.hostname.endsWith(".netlify.app");
  const body = new URLSearchParams({ "form-name": formName, ...fields });
  let res;
  try {
    res = await fetch(onNetlify ? "/__forms.html" : "/contact.php", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
      body: body.toString(),
    });
  } catch {
    throw new Error("Cannot reach the server. Check your connection and try again.");
  }
  if (!res.ok) {
    let msg = "Sorry, your message could not be sent. Please call us on +91-8088369946.";
    try { msg = (await res.json()).error || msg; } catch { /* not JSON */ }
    throw new Error(msg);
  }
}
