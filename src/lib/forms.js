// Contact and enquiry forms are handled by Netlify Forms (no backend needed).
// Field names must match the hidden forms in public/__forms.html.
export async function submitForm(formName, fields) {
  const body = new URLSearchParams({ "form-name": formName, ...fields });
  let res;
  try {
    res = await fetch("/__forms.html", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
    });
  } catch {
    throw new Error("Cannot reach the server. Check your connection and try again.");
  }
  if (!res.ok) throw new Error("Sorry, your message could not be sent. Please call us instead.");
}
