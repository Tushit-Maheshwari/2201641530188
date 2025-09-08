export function log(...messages: string[]) {
  const payload = { logs: messages };

  fetch("http://20.244.56.144/evaluation-service/log", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  }).catch((err) => {
    console.error("Failed to send log:", err);
  });
}