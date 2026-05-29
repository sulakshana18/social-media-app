function renderMessages(messages) {
  const container = document.getElementById("chatMessages");
  if (!container) return;

  container.innerHTML = messages
    .map((message) => `
      <div class="message ${message.from === "me" ? "me" : ""}">
        ${message.text}
      </div>
    `)
    .join("");

  container.scrollTop = container.scrollHeight;
}

document.addEventListener("DOMContentLoaded", async () => {
  await checkAuth();
  renderMessages(await getMessages());

  document.getElementById("messageForm")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const input = document.getElementById("messageInput");
    const text = input.value.trim();
    if (!text) return;

    await sendMessage(text);
    input.value = "";
    renderMessages(await getMessages());
  });
});
