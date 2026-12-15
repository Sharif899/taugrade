import { TASKS, evaluate, reportCsv } from "./core.js";

const $ = (id) => document.getElementById(id);
const state = { miners: [], currentMiners: null, result: null, label: "" };

const NETWORKS = {
  finney: "https://entrypoint-finney.opentensor.ai:443",
  test: "https://test.finney.opentensor.ai:443"
};

async function rpc(url, method) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params: [] })
  });
  if (!response.ok) throw new Error(`Chain endpoint returned HTTP ${response.status}`);
  const payload = await response.json();
  if (payload.error) throw new Error(payload.error.message ?? "Chain RPC error");
  return payload.result;
}

async function refreshChain() {
  const url = NETWORKS[$("network").value];
  $("chainError").textContent = "";
  try {
    const [health, header] = await Promise.all([
      rpc(url, "system_health"),
      rpc(url, "chain_getHeader")
    ]);
    $("chainBlock").textContent = parseInt(header.number, 16).toLocaleString("en-US");
    $("chainPeers").textContent = health.peers;
    $("chainSync").textContent = health.isSyncing ? "Yes" : "No";
    $("chainTime").textContent = new Date().toLocaleTimeString("en-GB");
  } catch (error) {
    $("chainBlock").textContent = "Unavailable";
    $("chainPeers").textContent = "Unavailable";
    $("chainSync").textContent = "Unavailable";
    $("chainTime").textContent = new Date().toLocaleTimeString("en-GB");
    $("chainError").textContent = `Live chain check failed: ${error.message}. The benchmark still works.`;
  }
}

function settings() {
  const clamp = (value, low, high, fallback) =>
    Number.isFinite(value) ? Math.min(high, Math.max(low, value)) : fallback;
  return {
    mix: {
      accuracy: clamp(Number($("mixAccuracy").value), 0, 100, 60),
      speed: clamp(Number($("mixSpeed").value), 0, 100, 15),
      cost: clamp(Number($("mixCost").value), 0, 100, 10),
      reliability: clamp(Number($("mixReliability").value), 0, 100, 15)
    },
    cap: clamp(Number($("cap").value), 5, 100, 40) / 100,
    temperature: clamp(Number($("temperature").value), 0.01, 1, 0.08)
  };
}

const pct = (v) => `${(v * 100).toFixed(1)} percent`;
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[c]));

async function fingerprint(result) {
  const canonical = JSON.stringify(result.rows.map((r) => ({
    name: r.name,
    composite: Number(r.composite.toFixed(6)),
    accuracy: Number(r.accuracy.toFixed(6)),
    weight: Number(r.weight.toFixed(6)),
    answers: r.answers.map((a) => [a.taskId, a.text ?? "", a.score])
  })));
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(canonical));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function render(miners, label, scroll = true) {
  state.currentMiners = miners;
  state.label = label;
  const result = evaluate(miners, settings());
  state.result = result;
  const leader = result.rows[0];
  $("resultSummary").textContent = leader
    ? `${label} ${result.rows.length} miners scored on ${TASKS.length} golden tasks. Leader: ${leader.name} at composite ${leader.composite.toFixed(3)} and accuracy ${pct(leader.accuracy)}.`
    : "No miners in this run.";
  $("resultTable").querySelector("tbody").innerHTML = result.rows.map((r) => `
    <tr>
      <td><strong>${esc(r.name)}</strong><br><span class="note">${r.answered} answers, ${r.failures} failures</span></td>
      <td><strong>${r.composite.toFixed(3)}</strong></td>
      <td>${pct(r.accuracy)}<br><span class="note">interval ${pct(r.accuracyInterval.low)} to ${pct(r.accuracyInterval.high)}</span></td>
      <td>${pct(r.passRate)}<br><span class="note">interval ${pct(r.passInterval.low)} to ${pct(r.passInterval.high)}</span></td>
      <td>${Math.round(r.latencyP50)} ms and ${Math.round(r.latencyP95)} ms<br><span class="note">${r.throughputPerMinute.toFixed(1)} answers per minute</span></td>
      <td>${pct(r.reliability)}${r.consistency === null ? "" : `<br><span class="note">repeat agreement ${pct(r.consistency)}</span>`}</td>
      <td>$${r.costUsd.toFixed(5)}<br><span class="note">$${r.costPerAnswer.toFixed(5)} per answer</span></td>
      <td>${r.rating.toFixed(2)}</td>
      <td><strong>${pct(r.weight)}</strong><div class="weightbar"><span style="width:${(r.weight * 100).toFixed(1)}%"></span></div></td>
    </tr>`).join("");
  const categories = [...new Set(TASKS.map((t) => t.category))];
  $("categories").innerHTML = result.rows.map((r) => `
    <p><strong>${esc(r.name)}</strong></p>
    ${categories.map((c) => `
      <div class="catrow"><span>${esc(c)}</span>
      <div class="catbar"><span style="width:${((r.categories[c] ?? 0) * 100).toFixed(0)}%"></span></div>
      <span>${pct(r.categories[c] ?? 0)}</span></div>`).join("")}`).join("");
  $("flags").innerHTML = result.flags.length
    ? result.flags.map((f) => `<li class="${esc(f.level)}">${esc(f.message)}</li>`).join("")
    : "<li>No gaming flags in this run. Copying, empty answers, cached replay speed, length stuffing and unstable repeats were all checked.</li>";
  $("auditMiner").innerHTML = result.rows.map((r) =>
    `<option value="${esc(r.name)}">${esc(r.name)}</option>`).join("");
  renderAudit();
  $("reportHash").textContent = await fingerprint(result);
  if (scroll) document.querySelector("#results").scrollIntoView({ behavior: "smooth", block: "start" });
}

function renderAudit() {
  if (!state.result) return;
  const row = state.result.rows.find((r) => r.name === $("auditMiner").value) ?? state.result.rows[0];
  if (!row) return;
  const taskById = Object.fromEntries(TASKS.map((t) => [t.id, t]));
  $("auditTable").querySelector("tbody").innerHTML = row.answers.map((a) => `
    <tr>
      <td>${esc(taskById[a.taskId]?.prompt ?? a.taskId)}</td>
      <td>${esc(a.category)}</td>
      <td><strong>${a.score.toFixed(2)}</strong></td>
      <td>${esc(a.reason)}</td>
      <td>${a.latencyMs ? `${Math.round(a.latencyMs)} ms` : "not timed"}</td>
      <td>${esc(a.error ? `Request failed: ${a.error}` : a.text)}</td>
    </tr>`).join("");
}

function download(filename, content, type) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

async function loadRecorded(scroll = true) {
  $("runStatus").textContent = "Loading the recorded live run.";
  const response = await fetch("examples/recordedrun.json");
  if (!response.ok) throw new Error(`Recorded run returned HTTP ${response.status}`);
  const data = await response.json();
  await render(data.miners,
    `Recorded live run captured ${new Date(data.capturedAt).toLocaleString("en-GB")}. Answers unedited, token counts estimated.`, scroll);
  $("runStatus").textContent = "Recorded run scored. Add your own miner endpoints to run live.";
}

function renderMinerList() {
  $("minerList").innerHTML = state.miners.length
    ? state.miners.map((m, i) =>
      `<li><strong>${esc(m.name)}</strong>, model ${esc(m.model)} <button data-remove="${i}">Remove</button></li>`).join("")
    : "<li class=\"note\">No live miners added yet.</li>";
  $("minerList").querySelectorAll("[data-remove]").forEach((button) => {
    button.addEventListener("click", () => {
      state.miners.splice(Number(button.dataset.remove), 1);
      renderMinerList();
    });
  });
}

async function callMiner(miner, prompt) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 60000);
  const started = performance.now();
  try {
    const response = await fetch(`${miner.base.replace(/\/$/, "")}/chat/completions`, {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        ...(miner.key ? { Authorization: `Bearer ${miner.key}` } : {})
      },
      body: JSON.stringify({
        model: miner.model,
        messages: [{ role: "user", content: prompt }],
        temperature: 0,
        max_tokens: 400
      })
    });
    const latencyMs = performance.now() - started;
    if (!response.ok) {
      return { text: "", latencyMs, error: `HTTP ${response.status}` };
    }
    const payload = await response.json();
    const text = payload.choices?.[0]?.message?.content;
    if (typeof text !== "string" || !text.trim()) {
      return { text: "", latencyMs, error: "Malformed response, no completion text" };
    }
    return {
      text,
      latencyMs,
      inputTokens: payload.usage?.prompt_tokens ?? Math.max(1, Math.round(prompt.split(/\s+/).length * 1.33)),
      outputTokens: payload.usage?.completion_tokens ?? Math.max(1, Math.round(text.split(/\s+/).length * 1.33))
    };
  } catch (error) {
    return {
      text: "",
      latencyMs: performance.now() - started,
      error: error.name === "AbortError" ? "Timed out after 60 seconds" : error.message
    };
  } finally {
    clearTimeout(timer);
  }
}

async function runLive() {
  if (!state.miners.length) {
    $("runStatus").textContent = "Add at least one miner endpoint first, or load the recorded run.";
    return;
  }
  const repeats = Number($("repeats").value);
  const total = state.miners.length * TASKS.length * repeats;
  let done = 0;
  $("progress").hidden = false;
  $("progress").value = 0;
  $("runLive").disabled = true;
  const miners = [];
  try {
    for (const miner of state.miners) {
      const answers = [];
      for (let repeat = 0; repeat < repeats; repeat++) {
        for (const task of TASKS) {
          $("runStatus").textContent = `Asking ${miner.name}, task ${done + 1} of ${total}.`;
          const reply = await callMiner(miner, task.prompt);
          answers.push({ taskId: task.id, ...reply });
          done++;
          $("progress").value = Math.round((done / total) * 100);
        }
      }
      miners.push({
        name: miner.name,
        priceInPerMillion: miner.priceIn,
        priceOutPerMillion: miner.priceOut,
        answers
      });
    }
    await render(miners, `Live run finished ${new Date().toLocaleString("en-GB")}.`);
    $("runStatus").textContent = "Live benchmark scored. Export the report or audit every answer below.";
  } finally {
    $("runLive").disabled = false;
    $("progress").hidden = true;
  }
}

$("refreshChain").addEventListener("click", refreshChain);
$("network").addEventListener("change", refreshChain);
$("loadRecorded").addEventListener("click", () =>
  loadRecorded().catch((e) => { $("runStatus").textContent = `Could not load recorded run: ${e.message}`; }));
$("minerForm").addEventListener("submit", (event) => {
  event.preventDefault();
  state.miners.push({
    name: $("minerName").value.trim(),
    base: $("minerBase").value.trim(),
    model: $("minerModel").value.trim(),
    key: $("minerKey").value.trim(),
    priceIn: Number($("priceIn").value),
    priceOut: Number($("priceOut").value)
  });
  $("minerKey").value = "";
  renderMinerList();
  $("runStatus").textContent = `${state.miners.length} miner endpoint ready. Add another or run the live benchmark.`;
});
$("runLive").addEventListener("click", runLive);
$("rescore").addEventListener("click", () => {
  if (state.currentMiners) render(state.currentMiners, state.label);
  else $("runStatus").textContent = "Score a run first, then rescore with new settings.";
});
$("auditMiner").addEventListener("change", renderAudit);
$("importFile").addEventListener("change", async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    const miners = Array.isArray(data) ? data : data.miners;
    const validMiner = (m) => m && typeof m === "object"
      && typeof m.name === "string" && m.name.trim()
      && Array.isArray(m.answers)
      && m.answers.every((ans) => ans && typeof ans === "object"
        && typeof ans.taskId === "string"
        && (ans.text === undefined || typeof ans.text === "string")
        && (ans.latencyMs === undefined || Number.isFinite(ans.latencyMs)));
    if (!Array.isArray(miners) || !miners.length || !miners.every(validMiner)) {
      throw new Error("Expected JSON with a miners array, each miner holding a name and typed answers.");
    }
    if (new Set(miners.map((m) => m.name)).size !== miners.length) {
      throw new Error("Miner names must be unique in an imported log.");
    }
    await render(miners, `Imported validator log ${file.name}.`);
  } catch (error) {
    $("runStatus").textContent = `Import failed: ${error.message}`;
  }
});
$("exportJson").addEventListener("click", async () => {
  if (!state.result) return;
  download("taugrade-report.json", JSON.stringify({
    label: state.label,
    fingerprint: $("reportHash").textContent,
    settings: settings(),
    rows: state.result.rows,
    flags: state.result.flags
  }, null, 2), "application/json");
});
$("exportCsv").addEventListener("click", () => {
  if (state.result) download("taugrade-report.csv", reportCsv(state.result), "text/csv");
});

$("taskList").innerHTML = TASKS.map((t) =>
  `<li><strong>${esc(t.category)}.</strong> ${esc(t.prompt)}</li>`).join("");
refreshChain();
if (new URLSearchParams(location.search).get("recorded") === "1") {
  loadRecorded(false).catch((e) => { $("runStatus").textContent = `Could not load recorded run: ${e.message}`; });
}
