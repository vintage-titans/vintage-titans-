(() => {
  const current = JSON.parse(localStorage.getItem("vtAccount") || "null");
  const target = prompt("Enter the friend's TikTok username or handle:");

  if (!current?.handle) {
    alert("Create or log in to an account first.");
    return;
  }

  if (!target?.trim()) return;

  const normalize = value => String(value)
    .trim()
    .replace(/^@/, "")
    .toLowerCase();

  fetch("/api/friends", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      from: normalize(current.handle),
      to: normalize(target)
    })
  })
    .then(async response => {
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.error || "Friend request failed.");
      alert(`Friend added: @${normalize(target)}`);
      location.reload();
    })
    .catch(error => alert(`Could not add friend: ${error.message}`));
})();
