const areas = [
  {
    id: "knowledge",
    name: "Process and Product Knowledge",
    description: "Accuracy, confidence with the process, policy clarity, and ability to connect guidance to the situation.",
    low: "Rebuild the foundation with targeted knowledge checks, quick reference practice, and one observed application before the next review.",
    mid: "Strengthen consistency by asking the team member to explain the process back using a real scenario and validating edge cases.",
    high: "Use this as a strength. Ask the team member to share examples or mentor a peer on one common scenario."
  },
  {
    id: "communication",
    name: "Communication Clarity",
    description: "Structure, pace, active listening, concise language, and confirmation that the message landed.",
    low: "Coach the team member to pause, structure the message in two or three clear points, and check understanding before moving on.",
    mid: "Practice making explanations shorter and more audience-specific, then ask one confirmation question to close the loop.",
    high: "Reinforce the clear structure and encourage continued use of simple, confident language."
  },
  {
    id: "engagement",
    name: "Engagement and Ownership",
    description: "Rapport, curiosity, accountability, confidence, and willingness to lead the interaction.",
    low: "Set a specific goal for opening the conversation, asking discovery questions, and taking ownership of the next step.",
    mid: "Build more proactive ownership by having the team member summarize the need, recommend the next action, and confirm commitment.",
    high: "Recognize the ownership shown and look for opportunities to stretch into more complex interactions."
  },
  {
    id: "explanation",
    name: "Ability to Explain and Coach",
    description: "Use of examples, logical flow, probing questions, and ability to help someone understand the why behind the action.",
    low: "Use role-play to practice explaining the reason behind each step, then have the team member teach the same point back.",
    mid: "Improve depth by adding examples, checking for understanding, and connecting the explanation to the customer's or learner's need.",
    high: "Capture this as a repeatable best practice and ask the team member to demonstrate it in a future peer coaching moment."
  },
  {
    id: "resolution",
    name: "Problem Solving and Follow Through",
    description: "Root-cause thinking, correct next steps, timely closure, documentation, and ownership of outcomes.",
    low: "Coach the team member to identify the real issue first, choose the next best action, and document the agreed follow-up.",
    mid: "Sharpen follow-through by setting clearer timelines, confirming ownership, and reviewing the outcome after the interaction.",
    high: "Reinforce the strong ownership and ask the team member to share the decision path used."
  }
];

const storageKey = "triadCoachingDashboard.v2";
const form = document.querySelector("#coachingForm");
const teamForm = document.querySelector("#teamForm");
const criteriaList = document.querySelector("#criteriaList");
const resultContent = document.querySelector("#resultContent");
const overallBadge = document.querySelector("#overallBadge");
const copyResult = document.querySelector("#copyResult");
const downloadResult = document.querySelector("#downloadResult");
const loadSample = document.querySelector("#loadSample");
const teamMemberOptions = document.querySelector("#teamMemberOptions");
const dashboardMemberFilter = document.querySelector("#dashboardMemberFilter");
const metricGrid = document.querySelector("#metricGrid");
const weeklyComparison = document.querySelector("#weeklyComparison");
const monthlyComparison = document.querySelector("#monthlyComparison");
const memberTable = document.querySelector("#memberTable");
const opportunitySummary = document.querySelector("#opportunitySummary");
const recentObservations = document.querySelector("#recentObservations");
const exportData = document.querySelector("#exportData");
const resetData = document.querySelector("#resetData");
const loadDemoTeam = document.querySelector("#loadDemoTeam");
const teamRoster = document.querySelector("#teamRoster");
const weeklyMemberHead = document.querySelector("#weeklyMemberHead");
const weeklyMemberBody = document.querySelector("#weeklyMemberBody");
const monthlyMemberHead = document.querySelector("#monthlyMemberHead");
const monthlyMemberBody = document.querySelector("#monthlyMemberBody");
const opportunityScoreHead = document.querySelector("#opportunityScoreHead");
const opportunityScoreBody = document.querySelector("#opportunityScoreBody");

let latestText = "";
let state = loadState();

function buildCriteria() {
  criteriaList.innerHTML = areas.map((area) => `
    <article class="criterion">
      <div class="criterion-top">
        <div>
          <h3>${area.name}</h3>
          <p>${area.description}</p>
        </div>
      </div>
      <div class="score-options" role="radiogroup" aria-label="${area.name} score">
        ${[1, 2, 3, 4, 5].map((score) => `
          <label title="${scoreLabel(score)}">
            <input type="radio" name="${area.id}" value="${score}" ${score === 3 ? "checked" : ""}>
            ${score}
          </label>
        `).join("")}
      </div>
      <div class="score-hint">1 = needs immediate coaching, 3 = meets expectations, 5 = role-model strength</div>
    </article>
  `).join("");
}

function scoreLabel(score) {
  return ["", "Needs immediate coaching", "Developing", "Meets expectations", "Strong", "Role model"][score];
}

function getFormData() {
  const data = new FormData(form);
  const scores = Object.fromEntries(areas.map((area) => [area.id, Number(data.get(area.id) || 3)]));
  return {
    leaderName: clean(data.get("leaderName")) || "Leader",
    teamMember: clean(data.get("teamMember")) || "Team member",
    triadType: clean(data.get("triadType")) || "Observed interaction",
    sessionDate: clean(data.get("sessionDate")) || todayIso(),
    strengths: clean(data.get("strengths")) || "No specific strength notes were entered.",
    opportunities: clean(data.get("opportunities")) || "No specific opportunity notes were entered.",
    scores
  };
}

function clean(value) {
  return String(value || "").trim();
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function generateFeedback(data) {
  const scoreRows = areas.map((area) => ({ ...area, score: data.scores[area.id] }));
  const total = scoreRows.reduce((sum, area) => sum + area.score, 0);
  const average = total / scoreRows.length;
  const percent = Math.round((total / (scoreRows.length * 5)) * 100);
  const lowest = [...scoreRows].sort((a, b) => a.score - b.score).slice(0, 2);
  const highest = [...scoreRows].sort((a, b) => b.score - a.score).slice(0, 2);
  const rating = overallRating(average);

  overallBadge.textContent = `${percent}% - ${rating}`;

  const html = `
    <div class="summary-grid">
      <div class="summary-card"><span>Leader</span><strong>${escapeHtml(data.leaderName)}</strong></div>
      <div class="summary-card"><span>Team member</span><strong>${escapeHtml(data.teamMember)}</strong></div>
      <div class="summary-card"><span>Score</span><strong>${total}/25 (${percent}%)</strong></div>
      <div class="summary-card"><span>Overall</span><strong>${rating}</strong></div>
    </div>

    <div class="feedback-block">
      <h3>Coaching Summary</h3>
      <p>${escapeHtml(data.teamMember)} showed strengths in ${joinNames(highest)}. The main coaching opportunity is to improve ${joinNames(lowest)}. Based on the observation, the next conversation should be specific, balanced, and focused on one or two behaviors that can be practiced before the next triad review.</p>
    </div>

    <div class="feedback-block">
      <h3>Observed Strengths</h3>
      <p>${escapeHtml(data.strengths)}</p>
    </div>

    <div class="feedback-block">
      <h3>Observed Opportunities</h3>
      <p>${escapeHtml(data.opportunities)}</p>
    </div>

    <div>
      <h3>Area-by-Area Feedback</h3>
      <div class="area-grid">
        ${scoreRows.map(areaCard).join("")}
      </div>
    </div>

    <div>
      <h3>Recommended Coaching Plan</h3>
      <ol class="action-list">
        <li>Start by recognizing one specific strength from the observation, using the exact behavior and its positive impact.</li>
        <li>Focus the coaching conversation on ${escapeHtml(lowest[0].name)} first, because this is the highest-impact development area.</li>
        <li>Use a practice loop: explain the expected behavior, role-play one example, ask the team member to repeat it back, then observe the behavior again.</li>
        <li>Agree on one measurable action before the next review, such as using a clearer explanation structure, asking a confirmation question, or documenting the next step.</li>
        <li>Schedule a follow-up observation and compare the same five scores to track movement.</li>
      </ol>
    </div>
  `;

  return {
    html,
    text: plainText(data, scoreRows, total, percent, rating, highest, lowest),
    metrics: { scoreRows, total, average, percent, rating, highest, lowest }
  };
}

function areaCard(area) {
  const level = area.score <= 2 ? "risk" : area.score === 3 ? "watch" : "good";
  const guidance = area.score <= 2 ? area.low : area.score === 3 ? area.mid : area.high;
  return `
    <article class="area-card ${level}">
      <h3>${escapeHtml(area.name)} - ${area.score}/5</h3>
      <p>${escapeHtml(guidance)}</p>
    </article>
  `;
}

function overallRating(average) {
  if (average >= 4.5) return "Role model";
  if (average >= 3.8) return "Strong";
  if (average >= 3) return "Meets expectations";
  if (average >= 2.2) return "Developing";
  return "Needs focused coaching";
}

function joinNames(items) {
  return items.map((item) => item.name).join(" and ");
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function plainText(data, scoreRows, total, percent, rating, highest, lowest) {
  const areaLines = scoreRows.map((area) => {
    const guidance = area.score <= 2 ? area.low : area.score === 3 ? area.mid : area.high;
    return `- ${area.name}: ${area.score}/5. ${guidance}`;
  }).join("\n");

  return `Team Leader Triad Coaching Feedback
Date: ${data.sessionDate}
Leader: ${data.leaderName}
Team member: ${data.teamMember}
Triad type: ${data.triadType}
Overall score: ${total}/25 (${percent}%) - ${rating}

Coaching summary:
${data.teamMember} showed strengths in ${joinNames(highest)}. The main coaching opportunity is to improve ${joinNames(lowest)}.

Observed strengths:
${data.strengths}

Observed opportunities:
${data.opportunities}

Area-by-area feedback:
${areaLines}

Recommended coaching plan:
1. Recognize one specific strength and its impact.
2. Focus first on ${lowest[0].name}.
3. Practice the expected behavior through role-play and teach-back.
4. Agree on one measurable action before the next review.
5. Schedule a follow-up observation and compare the same five scores.`;
}

function saveObservation(data, generated) {
  const opportunityAreas = generated.metrics.lowest.map((area) => area.name);
  const observation = {
    id: String(Date.now()),
    createdAt: new Date().toISOString(),
    leaderName: data.leaderName,
    teamMember: data.teamMember,
    triadType: data.triadType,
    sessionDate: data.sessionDate,
    strengths: data.strengths,
    opportunities: data.opportunities,
    scores: data.scores,
    total: generated.metrics.total,
    average: generated.metrics.average,
    percent: generated.metrics.percent,
    rating: generated.metrics.rating,
    opportunityAreas
  };

  addTeamMember(data.teamMember, false);
  state.observations.push(observation);
  saveState();
  renderDashboard();
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved && Array.isArray(saved.teamMembers) && Array.isArray(saved.observations)) {
      return normalizeState(saved);
    }
  } catch (error) {
    console.warn("Dashboard data could not be loaded.", error);
  }

  return { teamMembers: ["X", "Y", "Z"], observations: [] };
}

function normalizeState(saved) {
  const normalized = {
    teamMembers: uniqueNames(saved.teamMembers),
    observations: Array.isArray(saved.observations) ? saved.observations : []
  };
  if (!normalized.teamMembers.length && !normalized.observations.length) {
    normalized.teamMembers = ["X", "Y", "Z"];
  }
  return normalized;
}

function saveState() {
  localStorage.setItem(storageKey, JSON.stringify(state));
}

function addTeamMember(name, shouldRender = true) {
  const memberName = clean(name);
  if (!memberName) return;
  const exists = state.teamMembers.some((member) => member.toLowerCase() === memberName.toLowerCase());
  if (!exists) {
    state.teamMembers.push(memberName);
    state.teamMembers.sort((a, b) => a.localeCompare(b));
    saveState();
  }
  if (shouldRender) renderDashboard();
}

function selectedObservations() {
  const selected = dashboardMemberFilter.value;
  if (selected === "all") return [...state.observations];
  return state.observations.filter((item) => item.teamMember === selected);
}

function renderDashboard() {
  renderTeamOptions();
  renderTeamRoster();
  const observations = selectedObservations().sort((a, b) => new Date(a.sessionDate) - new Date(b.sessionDate));
  const latest = observations[observations.length - 1];
  const previous = observations[observations.length - 2];
  const avgPercent = average(observations.map((item) => item.percent));
  const weeklyAvg = averageObservationsPerWeek(observations);
  const latestTrend = latest && previous ? latest.percent - previous.percent : 0;

  metricGrid.innerHTML = `
    ${metricCard("Team members", state.teamMembers.length, "Names added to roster")}
    ${metricCard("Observations", observations.length, "Saved coaching records")}
    ${metricCard("Average score", observations.length ? `${Math.round(avgPercent)}%` : "-", "Across selected records")}
    ${metricCard("Avg. obs. / week", observations.length ? weeklyAvg.toFixed(1) : "-", "Based on active date range")}
  `;

  weeklyComparison.innerHTML = renderPeriodComparison(observations, "week");
  monthlyComparison.innerHTML = renderPeriodComparison(observations, "month");
  renderMemberPeriodTable("week");
  renderMemberPeriodTable("month");
  renderOpportunityScoreTable();
  memberTable.innerHTML = renderMemberRows();
  opportunitySummary.innerHTML = renderOpportunitySummary(observations);
  recentObservations.innerHTML = renderRecentObservations(observations);

  if (latest) {
    const movement = latestTrend === 0 ? "No prior movement yet" : `${formatTrend(latestTrend)} vs previous observation`;
    metricGrid.insertAdjacentHTML("beforeend", metricCard("Latest score", `${latest.percent}%`, movement));
  }
}

function renderTeamOptions() {
  const currentFilter = dashboardMemberFilter.value || "all";
  const currentTeamName = form.teamMember.value;
  const names = uniqueNames([...state.teamMembers, ...state.observations.map((item) => item.teamMember)]);

  teamMemberOptions.innerHTML = names.map((name) => `<option value="${escapeHtml(name)}"></option>`).join("");
  dashboardMemberFilter.innerHTML = `<option value="all">All team members</option>${names.map((name) => `<option value="${escapeHtml(name)}">${escapeHtml(name)}</option>`).join("")}`;

  dashboardMemberFilter.value = names.includes(currentFilter) ? currentFilter : "all";
  form.teamMember.value = currentTeamName;
}

function renderTeamRoster() {
  const names = uniqueNames([...state.teamMembers, ...state.observations.map((item) => item.teamMember)]);
  if (!names.length) {
    teamRoster.innerHTML = emptyMessage("Add team members to build your roster.");
    return;
  }
  teamRoster.innerHTML = names.map((name) => `<span class="roster-chip">${escapeHtml(name)}</span>`).join("");
}

function uniqueNames(names) {
  return [...new Set(names.map(clean).filter(Boolean))].sort((a, b) => a.localeCompare(b));
}

function metricCard(label, value, note) {
  return `
    <article class="metric-card">
      <span>${escapeHtml(label)}</span>
      <strong>${escapeHtml(value)}</strong>
      <em>${escapeHtml(note)}</em>
    </article>
  `;
}

function renderPeriodComparison(observations, period) {
  if (!observations.length) return emptyMessage("No observations saved yet.");

  const periods = buildPeriods(observations, period).slice(-6);
  return periods.map((item) => {
    const score = item.count ? `${Math.round(item.averagePercent)}%` : "-";
    return `
      <div class="comparison-row">
        <strong>${escapeHtml(item.label)}</strong>
        <div class="bar-track"><div class="bar-fill" style="width: ${Math.max(item.averagePercent || 0, 2)}%"></div></div>
        <span>${score} / ${item.count} obs.</span>
      </div>
    `;
  }).join("");
}

function renderMemberPeriodTable(period) {
  const names = visibleMemberNames();
  const observations = selectedObservations();
  const periodItems = buildPeriods(observations, period).slice(-6);
  const head = period === "week" ? weeklyMemberHead : monthlyMemberHead;
  const body = period === "week" ? weeklyMemberBody : monthlyMemberBody;
  const emptyColspan = periodItems.length + 4;

  head.innerHTML = `
    <tr>
      <th>Team member</th>
      ${periodItems.map((item) => `<th>${escapeHtml(item.label)}</th>`).join("")}
      <th>Avg.</th>
      <th>Obs.</th>
      <th>Movement</th>
    </tr>
  `;

  if (!names.length) {
    body.innerHTML = `<tr><td colspan="${emptyColspan}">Add team members to compare performance.</td></tr>`;
    return;
  }

  body.innerHTML = names.map((name) => {
    const records = observations
      .filter((item) => item.teamMember === name)
      .sort((a, b) => new Date(a.sessionDate) - new Date(b.sessionDate));
    const periodCells = periodItems.map((periodItem) => {
      const periodRecords = records.filter((record) => {
        const key = period === "week" ? weekKey(record.sessionDate) : monthKey(record.sessionDate);
        return key === periodItem.key;
      });
      const value = periodRecords.length ? `${Math.round(average(periodRecords.map((item) => item.percent)))}%` : "-";
      return `<td class="${periodRecords.length ? "score-cell" : "muted-cell"}">${value}</td>`;
    }).join("");
    const latest = records[records.length - 1];
    const previous = records[records.length - 2];
    const movement = latest && previous ? trendBadge(latest.percent - previous.percent) : "-";
    const avgScore = records.length ? `${Math.round(average(records.map((item) => item.percent)))}%` : "-";
    return `
      <tr>
        <td><strong>${escapeHtml(name)}</strong></td>
        ${periodCells}
        <td>${avgScore}</td>
        <td>${records.length}</td>
        <td>${movement}</td>
      </tr>
    `;
  }).join("");
}

function renderOpportunityScoreTable() {
  const names = visibleMemberNames();
  const observations = selectedObservations();
  const emptyColspan = names.length + 3;

  opportunityScoreHead.innerHTML = `
    <tr>
      <th>Opportunity area</th>
      ${names.map((name) => `<th>${escapeHtml(name)}</th>`).join("")}
      <th>Team avg.</th>
      <th>Lowest score count</th>
    </tr>
  `;

  if (!names.length) {
    opportunityScoreBody.innerHTML = `<tr><td colspan="${emptyColspan}">Add team members to compare opportunity-area scores.</td></tr>`;
    return;
  }

  opportunityScoreBody.innerHTML = areas.map((area) => {
    const areaScores = observations.map((item) => item.scores[area.id]).filter((score) => Number.isFinite(score));
    const memberCells = names.map((name) => {
      const memberScores = observations
        .filter((item) => item.teamMember === name)
        .map((item) => item.scores[area.id])
        .filter((score) => Number.isFinite(score));
      const value = memberScores.length ? `${average(memberScores).toFixed(1)}/5` : "-";
      return `<td class="${memberScores.length ? "score-cell" : "muted-cell"}">${value}</td>`;
    }).join("");
    const lowCount = observations.filter((item) => item.opportunityAreas.includes(area.name)).length;
    return `
      <tr>
        <td><strong>${escapeHtml(area.name)}</strong></td>
        ${memberCells}
        <td>${areaScores.length ? `${average(areaScores).toFixed(1)}/5` : "-"}</td>
        <td>${lowCount}</td>
      </tr>
    `;
  }).join("");
}

function visibleMemberNames() {
  const selected = dashboardMemberFilter.value;
  const names = uniqueNames([...state.teamMembers, ...state.observations.map((item) => item.teamMember)]);
  if (selected && selected !== "all") return names.filter((name) => name === selected);
  return names;
}

function buildPeriods(observations, period) {
  const groups = new Map();
  observations.forEach((item) => {
    const key = period === "week" ? weekKey(item.sessionDate) : monthKey(item.sessionDate);
    const label = period === "week" ? weekLabel(item.sessionDate) : monthLabel(item.sessionDate);
    if (!groups.has(key)) groups.set(key, { key, label, items: [] });
    groups.get(key).items.push(item);
  });

  return [...groups.values()]
    .sort((a, b) => a.key.localeCompare(b.key))
    .map((group) => ({
      key: group.key,
      label: group.label,
      count: group.items.length,
      averagePercent: average(group.items.map((item) => item.percent))
    }));
}

function renderMemberRows() {
  const names = uniqueNames([...state.teamMembers, ...state.observations.map((item) => item.teamMember)]);
  if (!names.length) {
    return `<tr><td colspan="6">Add a team member or save an observation to begin.</td></tr>`;
  }

  return names.map((name) => {
    const records = state.observations
      .filter((item) => item.teamMember === name)
      .sort((a, b) => new Date(a.sessionDate) - new Date(b.sessionDate));
    const latest = records[records.length - 1];
    const previous = records[records.length - 2];
    const trend = latest && previous ? latest.percent - previous.percent : null;
    return `
      <tr>
        <td><strong>${escapeHtml(name)}</strong></td>
        <td>${records.length}</td>
        <td>${records.length ? `${Math.round(average(records.map((item) => item.percent)))}%` : "-"}</td>
        <td>${latest ? `${latest.percent}%` : "-"}</td>
        <td>${trend === null ? "-" : trendBadge(trend)}</td>
        <td>${latest ? escapeHtml(latest.opportunityAreas[0]) : "-"}</td>
      </tr>
    `;
  }).join("");
}

function renderOpportunitySummary(observations) {
  if (!observations.length) return emptyMessage("Opportunity counts will appear after observations are saved.");

  const counts = new Map();
  observations.forEach((item) => {
    item.opportunityAreas.forEach((area) => counts.set(area, (counts.get(area) || 0) + 1));
  });

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => `
      <div class="opportunity-item">
        <strong>${escapeHtml(name)}</strong>
        <span>${count}</span>
      </div>
    `).join("");
}

function renderRecentObservations(observations) {
  if (!observations.length) return emptyMessage("Recent observations will appear here.");

  return [...observations]
    .sort((a, b) => new Date(b.sessionDate) - new Date(a.sessionDate))
    .slice(0, 6)
    .map((item) => `
      <div class="recent-item">
        <strong>${escapeHtml(item.teamMember)} - ${item.percent}% - ${escapeHtml(item.rating)}</strong>
        <span class="recent-meta">${formatDate(item.sessionDate)} | ${escapeHtml(item.triadType)} | Opportunity: ${escapeHtml(item.opportunityAreas[0])}</span>
      </div>
    `).join("");
}

function emptyMessage(message) {
  return `<p class="empty-state">${escapeHtml(message)}</p>`;
}

function average(values) {
  const valid = values.filter((value) => Number.isFinite(value));
  if (!valid.length) return 0;
  return valid.reduce((sum, value) => sum + value, 0) / valid.length;
}

function averageObservationsPerWeek(observations) {
  if (!observations.length) return 0;
  const dates = observations.map((item) => parseLocalDate(item.sessionDate)).sort((a, b) => a - b);
  const first = startOfWeek(dates[0]);
  const last = startOfWeek(dates[dates.length - 1]);
  const weeks = Math.max(1, Math.round((last - first) / 604800000) + 1);
  return observations.length / weeks;
}

function trendBadge(value) {
  const className = value > 0 ? "trend-good" : value < 0 ? "trend-risk" : "trend-watch";
  return `<span class="${className}">${escapeHtml(formatTrend(value))}</span>`;
}

function formatTrend(value) {
  if (value > 0) return `+${Math.round(value)} pts`;
  if (value < 0) return `${Math.round(value)} pts`;
  return "0 pts";
}

function parseLocalDate(value) {
  const [year, month, day] = String(value || todayIso()).split("-").map(Number);
  return new Date(year, month - 1, day);
}

function startOfWeek(date) {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = copy.getDay() || 7;
  copy.setDate(copy.getDate() - day + 1);
  return copy;
}

function weekKey(value) {
  const start = startOfWeek(parseLocalDate(value));
  return start.toISOString().slice(0, 10);
}

function weekLabel(value) {
  const start = startOfWeek(parseLocalDate(value));
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  return `${formatShortDate(start)} - ${formatShortDate(end)}`;
}

function monthKey(value) {
  return String(value || todayIso()).slice(0, 7);
}

function monthLabel(value) {
  const date = parseLocalDate(`${monthKey(value)}-01`);
  return date.toLocaleDateString(undefined, { month: "short", year: "numeric" });
}

function formatDate(value) {
  return parseLocalDate(value).toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" });
}

function formatShortDate(date) {
  return date.toLocaleDateString(undefined, { day: "2-digit", month: "short" });
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = getFormData();
  const result = generateFeedback(data);
  latestText = result.text;
  resultContent.classList.remove("empty-state");
  resultContent.innerHTML = result.html;
  saveObservation(data, result);
});

teamForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = clean(new FormData(teamForm).get("newMember"));
  addTeamMember(name);
  teamForm.reset();
});

dashboardMemberFilter.addEventListener("change", renderDashboard);

copyResult.addEventListener("click", async () => {
  if (!latestText) return;
  await navigator.clipboard.writeText(latestText);
  copyResult.textContent = "Copied";
  setTimeout(() => {
    copyResult.textContent = "Copy";
  }, 1200);
});

downloadResult.addEventListener("click", () => {
  if (!latestText) return;
  downloadFile("triad-coaching-feedback.txt", latestText, "text/plain");
});

exportData.addEventListener("click", () => {
  downloadFile("triad-coaching-dashboard-data.json", JSON.stringify(state, null, 2), "application/json");
});

resetData.addEventListener("click", () => {
  const confirmed = window.confirm("Clear all team members and saved observations from this browser?");
  if (!confirmed) return;
  state = { teamMembers: [], observations: [] };
  saveState();
  renderDashboard();
});

loadSample.addEventListener("click", () => {
  form.leaderName.value = "Priya Sharma";
  form.teamMember.value = "A. Kumar";
  form.triadType.value = "Customer call observation";
  form.sessionDate.value = todayIso();
  form.strengths.value = "Opened the conversation confidently, listened without interrupting, and used a positive tone throughout. The customer felt acknowledged and the next step was confirmed clearly.";
  form.opportunities.value = "The policy explanation was too long and included details the customer did not need. The agent missed one chance to check understanding and did not document the follow-up timeline until prompted.";
  setScore("knowledge", 3);
  setScore("communication", 3);
  setScore("engagement", 4);
  setScore("explanation", 2);
  setScore("resolution", 3);
});

loadDemoTeam.addEventListener("click", () => {
  ["X", "Y", "Z"].forEach((name) => addTeamMember(name, false));
  saveState();
  renderDashboard();
});

function downloadFile(filename, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function setScore(name, score) {
  const input = document.querySelector(`input[name="${name}"][value="${score}"]`);
  if (input) input.checked = true;
}

buildCriteria();
renderDashboard();
