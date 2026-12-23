
import React, { useState } from "react";
import "./App.css";

const initialData = {
  eventName: "Annual Company Celebration",
  eventType: "Corporate Event",
  attendees: 150,
  budget: 10000,
  duration: 5,
  date: "",
  location: "Indoor",
  formality: "Formal",

  venueBudget: 2500,
  cateringBudget: 3000,
  decorationBudget: 1000,
  entertainmentBudget: 1000,
  photographyBudget: 800,
  transportBudget: 500,
  otherBudget: 500,

  venue: "Confirmed",
  catering: "Confirmed",
  decoration: "Pending",
  entertainment: "Pending",
  photography: "Confirmed",
  invitations: "Completed",
  accessibility: "Available",
  weatherPlan: "Prepared",
  staff: 10,
  preparationDays: 30,
};

const eventTypes = [
  "Wedding",
  "Birthday Party",
  "Corporate Event",
  "Conference",
  "Workshop",
  "Graduation Ceremony",
  "Concert",
  "Exhibition",
  "Charity Event",
  "Other",
];

function analyzeEvent(data) {
  const attendees = Number(data.attendees);
  const budget = Number(data.budget);
  const duration = Number(data.duration);
  const staff = Number(data.staff);
  const preparationDays = Number(data.preparationDays);

  const budgetFields = [
    "venueBudget",
    "cateringBudget",
    "decorationBudget",
    "entertainmentBudget",
    "photographyBudget",
    "transportBudget",
    "otherBudget",
  ];

  const totalAllocated = budgetFields.reduce(
    (sum, key) => sum + Number(data[key] || 0),
    0
  );

  if (
    !Number.isFinite(attendees) ||
    !Number.isFinite(budget) ||
    !Number.isFinite(duration) ||
    !Number.isFinite(staff) ||
    !Number.isFinite(preparationDays) ||
    attendees <= 0 ||
    budget <= 0 ||
    duration <= 0 ||
    staff < 0 ||
    preparationDays < 0 ||
    budgetFields.some(key =>
      !Number.isFinite(Number(data[key])) || Number(data[key]) < 0
    )
  ) {
    return {
      valid: false,
      message: "Please enter valid positive event information and non-negative budget allocations."
    };
  }

  let score = 100;
  const rules = [];
  const recommendations = [];
  const risks = [];

  const addRule = (type, title, message, penalty = 0) => {
    rules.push({ type, title, message });
    score -= penalty;
  };

  // RULE 1: Budget evaluation
  const remaining = budget - totalAllocated;
  const budgetRatio = totalAllocated / budget;

  if (totalAllocated > budget) {
    addRule(
      "danger",
      "Budget Exceeded",
      `Your allocated budget exceeds the available budget by $${Math.abs(remaining).toLocaleString()}.`,
      25
    );
    risks.push("Budget exceeds available funds.");
    recommendations.push("Reduce costs or increase the available budget before confirming suppliers.");
  } else if (budgetRatio > 0.9) {
    addRule(
      "warning",
      "Limited Budget Reserve",
      "More than 90% of your budget has been allocated. There is little room for unexpected costs.",
      12
    );
    recommendations.push("Reserve at least 10% of your budget for unexpected expenses.");
  } else {
    addRule(
      "success",
      "Budget Within Limits",
      `You have $${remaining.toLocaleString()} available after current allocations.`
    );
  }

  // RULE 2: Contingency budget
  const reserve = remaining / budget * 100;

  if (reserve < 10) {
    recommendations.push("Create a contingency fund of approximately 10–15% of the total event budget.");
  }

  // RULE 3: Venue
  if (data.venue === "Not Booked") {
    addRule(
      "danger",
      "Venue Not Booked",
      "The event venue has not been booked.",
      15
    );
    risks.push("Venue availability is not secured.");
    recommendations.push("Book and confirm a venue that accommodates all attendees.");
  } else if (data.venue === "Pending") {
    addRule(
      "warning",
      "Venue Confirmation Pending",
      "The venue booking is not yet confirmed.",
      8
    );
    recommendations.push("Obtain written venue confirmation.");
  } else {
    addRule(
      "success",
      "Venue Confirmed",
      "The venue booking is confirmed."
    );
  }

  // RULE 4: Catering
  if (data.catering === "Not Arranged") {
    addRule(
      "danger",
      "Catering Not Arranged",
      "Food and beverage arrangements have not been made.",
      12
    );
    risks.push("Catering arrangements are missing.");
    recommendations.push("Arrange food and beverages according to attendee numbers and dietary requirements.");
  } else if (data.catering === "Pending") {
    addRule(
      "warning",
      "Catering Pending",
      "Catering arrangements need confirmation.",
      6
    );
  } else {
    addRule(
      "success",
      "Catering Arranged",
      "Catering has been confirmed."
    );
  }

  // RULE 5: Preparation time
  let minimumDays = 7;

  if (attendees > 500) minimumDays = 120;
  else if (attendees > 200) minimumDays = 90;
  else if (attendees > 100) minimumDays = 60;
  else if (attendees > 50) minimumDays = 30;

  if (preparationDays < minimumDays) {
    addRule(
      "warning",
      "Insufficient Preparation Time",
      `This event has ${preparationDays} preparation days. A planning window of approximately ${minimumDays} days is suggested.`,
      15
    );
    recommendations.push("Prioritize venue, supplier and logistics confirmations.");
  } else {
    addRule(
      "success",
      "Preparation Time Acceptable",
      "Your preparation period meets the estimated planning guideline."
    );
  }

  // RULE 6: Staffing
  const recommendedStaff = Math.ceil(attendees / 25);

  if (staff < recommendedStaff) {
    addRule(
      "warning",
      "Insufficient Event Staff",
      `You have ${staff} staff members. Approximately ${recommendedStaff} are suggested as a planning baseline.`,
      10
    );
    recommendations.push(`Consider arranging approximately ${recommendedStaff} staff members, subject to venue layout and event complexity.`);
  } else {
    addRule(
      "success",
      "Staffing Level Acceptable",
      "The available staff meets the estimated planning baseline."
    );
  }

  // RULE 7: Event duration
  if (duration > 12) {
    addRule(
      "warning",
      "Long Event Duration",
      "The event lasts more than 12 hours. Consider staff shifts, breaks and refreshments.",
      5
    );
    recommendations.push("Create a staff rotation and attendee refreshment schedule.");
  }

  // RULE 8: Event services
  const services = [
    ["decoration", "Decoration"],
    ["entertainment", "Entertainment"],
    ["photography", "Photography"],
  ];

  services.forEach(([key, label]) => {
    if (data[key] === "Not Arranged") {
      addRule(
        "warning",
        `${label} Not Arranged`,
        `${label} arrangements are missing.`,
        5
      );
      recommendations.push(`Arrange ${label.toLowerCase()} services or confirm whether they are necessary for this event.`);
    } else if (data[key] === "Pending") {
      addRule(
        "info",
        `${label} Pending`,
        `${label} arrangements are not finalized.`,
        2
      );
    } else {
      addRule(
        "success",
        `${label} Confirmed`,
        `${label} arrangements are completed.`
      );
    }
  });

  // RULE 9: Invitations
  if (data.invitations === "Not Sent") {
    addRule(
      "warning",
      "Invitations Not Sent",
      "Invitations have not been distributed.",
      7
    );
    recommendations.push("Send invitations and establish an attendee confirmation process.");
  } else if (data.invitations === "Pending") {
    addRule(
      "info",
      "Invitation Process Pending",
      "Invitation distribution is still in progress.",
      3
    );
  } else {
    addRule(
      "success",
      "Invitations Completed",
      "The invitations have been distributed."
    );
  }

  // RULE 10: Accessibility
  if (data.accessibility === "Not Available") {
    addRule(
      "danger",
      "Accessibility Concern",
      "Accessibility arrangements are not available.",
      15
    );
    risks.push("Venue accessibility requirements may not be met.");
    recommendations.push("Ensure accessible entrances, seating, restrooms and appropriate assistance.");
  } else {
    addRule(
      "success",
      "Accessibility Arrangements",
      "Accessibility arrangements are reported as available."
    );
  }

  // RULE 11: Weather contingency
  if (data.location === "Outdoor" && data.weatherPlan === "Not Prepared") {
    addRule(
      "danger",
      "Outdoor Weather Risk",
      "No alternative weather plan exists for this outdoor event.",
      15
    );
    risks.push("Weather may disrupt the outdoor event.");
    recommendations.push("Prepare an indoor alternative, tents or a postponement plan.");
  } else if (data.location === "Outdoor") {
    addRule(
      "success",
      "Outdoor Contingency",
      "A weather contingency plan is reported as prepared."
    );
  }

  // RULE 12: Event type-specific recommendations
  if (data.eventType === "Wedding") {
    recommendations.push("Prepare a detailed ceremony schedule, seating chart and guest coordination plan.");
  }

  if (data.eventType === "Conference") {
    recommendations.push("Confirm speakers, presentation equipment, registration and session timing.");
  }

  if (data.eventType === "Corporate Event") {
    recommendations.push("Prepare the agenda, speaker schedule, branding and attendee registration.");
  }

  if (data.eventType === "Concert") {
    recommendations.push("Confirm sound systems, stage safety, crowd management and emergency procedures.");
  }

  if (data.eventType === "Workshop") {
    recommendations.push("Prepare learning materials, participant seating and required equipment.");
  }

  if (data.eventType === "Birthday Party") {
    recommendations.push("Coordinate the celebration schedule, decorations, cake and entertainment.");
  }

  if (recommendations.length === 0) {
    recommendations.push("Continue monitoring suppliers and review the event checklist regularly.");
  }

  score = Math.max(0, Math.min(100, score));

  let readiness;

  if (score >= 85) readiness = "Excellent";
  else if (score >= 70) readiness = "Good";
  else if (score >= 50) readiness = "Needs Attention";
  else readiness = "Poor";

  let decision;
  let decisionType;

  if (score >= 85 && risks.length === 0) {
    decision = "READY FOR EVENT EXECUTION";
    decisionType = "success";
  } else if (score >= 70) {
    decision = "ALMOST READY";
    decisionType = "info";
  } else if (score >= 50) {
    decision = "MORE PLANNING REQUIRED";
    decisionType = "warning";
  } else {
    decision = "NOT READY";
    decisionType = "danger";
  }

  const checklist = [
    ["Confirm venue booking", data.venue === "Confirmed"],
    ["Finalize catering", data.catering === "Confirmed"],
    ["Complete decorations", data.decoration === "Confirmed"],
    ["Confirm entertainment", data.entertainment === "Confirmed"],
    ["Confirm photography", data.photography === "Confirmed"],
    ["Send invitations", data.invitations === "Completed"],
    ["Prepare accessibility arrangements", data.accessibility === "Available"],
    ["Prepare weather contingency", data.location !== "Outdoor" || data.weatherPlan === "Prepared"],
  ];

  return {
    valid: true,
    score,
    readiness,
    decision,
    decisionType,
    rules,
    recommendations: [...new Set(recommendations)],
    risks,
    totalAllocated,
    remaining,
    reserve,
    recommendedStaff,
    checklist,
  };
}

export default function App() {
  const [data, setData] = useState(initialData);
  const [result, setResult] = useState(null);
  const [tab, setTab] = useState("dashboard");

  const update = (key, value) => {
    setData(prev => ({ ...prev, [key]: value }));
  };

  const money = value =>
    "$" + Number(value || 0).toLocaleString("en-US");

  const runAnalysis = () => {
    const analysis = analyzeEvent(data);
    setResult(analysis);
    setTab("results");
  };

  const reset = () => {
    setData(initialData);
    setResult(null);
    setTab("dashboard");
  };

  const budgetFields = [
    ["venueBudget", "Venue Budget"],
    ["cateringBudget", "Catering Budget"],
    ["decorationBudget", "Decoration Budget"],
    ["entertainmentBudget", "Entertainment Budget"],
    ["photographyBudget", "Photography Budget"],
    ["transportBudget", "Transportation Budget"],
    ["otherBudget", "Other Expenses"],
  ];

  const selectField = (key, label, options) => (
    <div className="field" key={key}>
      <label>{label}</label>
      <select value={data[key]} onChange={e => update(key, e.target.value)}>
        {options.map(option => (
          <option key={option} value={option}>{option}</option>
        ))}
      </select>
    </div>
  );

  const numberField = (key, label, suffix = "") => (
    <div className="field" key={key}>
      <label>{label}</label>
      <div className="input-wrap">
        <input
          type="number"
          min="0"
          value={data[key]}
          onChange={e => update(key, e.target.value)}
        />
        {suffix && <span>{suffix}</span>}
      </div>
    </div>
  );

  const selectStatus = ["Confirmed", "Pending", "Not Booked"];

  return (
    <div className="app">

      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">✦</div>
          <div>
            <h2>EventWise</h2>
            <span>Smart Event Advisor</span>
          </div>
        </div>

        <p className="nav-label">WORKSPACE</p>

        {[
          ["dashboard", "▦", "Dashboard"],
          ["event", "◈", "Event Information"],
          ["budget", "💰", "Budget Planning"],
          ["services", "⚙", "Event Services"],
          ["results", "✧", "Expert Analysis"],
        ].map(([id, icon, label]) => (
          <button
            key={id}
            className={`nav-item ${tab === id ? "active" : ""}`}
            onClick={() => setTab(id)}
          >
            <span>{icon}</span>{label}
          </button>
        ))}

        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <span>💡</span>
            <strong>Planning Tip</strong>
            <p>Successful events begin with clear objectives, realistic budgets and early preparation.</p>
          </div>
          <small>EVENTWISE VERSION 1.0</small>
        </div>
      </aside>

      <main className="main">

        <header className="topbar">
          <div>
            <span className="breadcrumb">Workspace / Event Planning</span>
            <h1>
              {tab === "dashboard" ? "Event Planning Dashboard" :
               tab === "event" ? "Event Information" :
               tab === "budget" ? "Budget Planning" :
               tab === "services" ? "Event Services" :
               "Expert System Analysis"}
            </h1>
          </div>

          <div className="online">
            <span></span> Expert System Online
          </div>
        </header>

        <section className="hero">
          <div>
            <span>YOUR INTELLIGENT EVENT ASSISTANT</span>
            <h2>Plan better events. Make smarter decisions.</h2>
            <p>Provide your event requirements and let the expert system generate a personalized planning strategy.</p>
          </div>
          <div className="hero-icon">🎉</div>
        </section>

        {tab === "dashboard" && (
          <>
            <div className="section-title">
              <div>
                <h2>Overview</h2>
                <p>Manage and evaluate your event planning process.</p>
              </div>
              <button className="primary-btn" onClick={() => setTab("event")}>
                + New Event Evaluation
              </button>
            </div>

            <div className="stats-grid">
              <Stat icon="🎟️" label="Event Attendees" value={Number(data.attendees).toLocaleString()} color="purple"/>
              <Stat icon="💰" label="Available Budget" value={money(data.budget)} color="green"/>
              <Stat icon="📅" label="Event Duration" value={data.duration + " Hours"} color="orange"/>
              <Stat icon="👥" label="Event Staff" value={data.staff} color="blue"/>
            </div>

            <div className="dashboard-grid">
              <div className="card">
                <div className="card-heading">
                  <div>
                    <h3>Planning Workflow</h3>
                    <p>Complete the following planning stages.</p>
                  </div>
                  <span>📋</span>
                </div>

                {[
                  ["01", "Event Information", "Define event type, attendees and requirements.", "event"],
                  ["02", "Budget Planning", "Allocate resources across event expenses.", "budget"],
                  ["03", "Event Services", "Manage venue, catering and other arrangements.", "services"],
                  ["04", "Expert Analysis", "Evaluate readiness and get recommendations.", "results"],
                ].map(([num, title, description, target]) => (
                  <div className="workflow" key={num}>
                    <div className="workflow-num">{num}</div>
                    <div className="workflow-text">
                      <strong>{title}</strong>
                      <p>{description}</p>
                    </div>
                    <button onClick={() => setTab(target)}>→</button>
                  </div>
                ))}
              </div>

              <div className="card advisor-card">
                <div className="advisor-icon">🧠</div>
                <h3>Event Planning Expert</h3>
                <p>Our rule-based system evaluates event budgets, resources, preparation time, service arrangements and potential risks.</p>

                <div className="tags">
                  <span>Budget Analysis</span>
                  <span>Risk Detection</span>
                  <span>Smart Planning</span>
                </div>

                <button className="primary-btn full" onClick={() => setTab("event")}>
                  Start Planning →
                </button>
              </div>
            </div>

            {result?.valid && (
              <div className="card">
                <h3>Last Event Evaluation</h3>
                <div className="last-result">
                  <div>
                    <strong>{result.decision}</strong>
                    <p>Readiness score: {result.score}/100</p>
                  </div>
                  <button className="secondary-btn" onClick={() => setTab("results")}>
                    View Analysis →
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {tab === "event" && (
          <section className="card form-card">
            <div className="card-heading">
              <div>
                <span className="eyebrow">STEP 01</span>
                <h2>Event Information</h2>
                <p>Enter the basic information and requirements of your event.</p>
              </div>
              <span className="large-icon">🎪</span>
            </div>

            <div className="form-section">
              <h3>General Information</h3>
              <div className="form-grid">
                <div className="field full-width">
                  <label>Event Name</label>
                  <input
                    value={data.eventName}
                    onChange={e => update("eventName", e.target.value)}
                    placeholder="Enter event name"
                  />
                </div>

                {selectField("eventType", "Event Type", eventTypes)}

                <div className="field">
                  <label>Event Date</label>
                  <input
                    type="date"
                    value={data.date}
                    onChange={e => update("date", e.target.value)}
                  />
                </div>

                {numberField("attendees", "Expected Attendees", "People")}
                {numberField("duration", "Event Duration", "Hours")}
                {numberField("preparationDays", "Preparation Time", "Days")}

                {selectField("location", "Event Location", ["Indoor", "Outdoor"])}

                {selectField("formality", "Event Style", ["Formal", "Informal", "Semi-formal"])}
              </div>
            </div>

            <div className="form-section">
              <h3>Financial Information</h3>
              <div className="form-grid">
                {numberField("budget", "Total Available Budget", "$")}
              </div>
            </div>

            <div className="form-actions">
              <button className="secondary-btn" onClick={reset}>Reset</button>
              <button className="primary-btn" onClick={() => setTab("budget")}>
                Next: Budget Planning →
              </button>
            </div>
          </section>
        )}

        {tab === "budget" && (
          <section className="card form-card">
            <div className="card-heading">
              <div>
                <span className="eyebrow">STEP 02</span>
                <h2>Budget Planning</h2>
                <p>Distribute your available event budget across different categories.</p>
              </div>
              <span className="large-icon">💰</span>
            </div>

            <div className="budget-overview">
              <div>
                <span>Total Available</span>
                <strong>{money(data.budget)}</strong>
              </div>
              <div>
                <span>Allocated Budget</span>
                <strong>
                  {money(budgetFields.reduce((s, [key]) => s + Number(data[key] || 0), 0))}
                </strong>
              </div>
              <div>
                <span>Remaining</span>
                <strong className={
                  Number(data.budget) - budgetFields.reduce(
                    (s, [key]) => s + Number(data[key] || 0), 0
                  ) < 0 ? "negative" : "positive"
                }>
                  {money(Number(data.budget) - budgetFields.reduce(
                    (s, [key]) => s + Number(data[key] || 0), 0
                  ))}
                </strong>
              </div>
            </div>

            <div className="form-section">
              <h3>Expense Allocation</h3>
              <div className="form-grid">
                {budgetFields.map(([key, label]) => numberField(key, label, "$"))}
              </div>
            </div>

            <div className="form-actions">
              <button className="secondary-btn" onClick={() => setTab("event")}>← Back</button>
              <button className="primary-btn" onClick={() => setTab("services")}>
                Next: Event Services →
              </button>
            </div>
          </section>
        )}

        {tab === "services" && (
          <section className="card form-card">
            <div className="card-heading">
              <div>
                <span className="eyebrow">STEP 03</span>
                <h2>Event Services & Resources</h2>
                <p>Specify the preparation status of each event service.</p>
              </div>
              <span className="large-icon">⚙️</span>
            </div>

            <div className="form-section">
              <h3>Service Arrangements</h3>
              <div className="form-grid">
                {selectField("venue", "Venue Booking", ["Confirmed", "Pending", "Not Booked"])}
                {selectField("catering", "Catering", ["Confirmed", "Pending", "Not Arranged"])}
                {selectField("decoration", "Decoration", ["Confirmed", "Pending", "Not Arranged"])}
                {selectField("entertainment", "Entertainment", ["Confirmed", "Pending", "Not Arranged"])}
                {selectField("photography", "Photography", ["Confirmed", "Pending", "Not Arranged"])}
                {selectField("invitations", "Invitations", ["Completed", "Pending", "Not Sent"])}
              </div>
            </div>

            <div className="form-section">
              <h3>Additional Requirements</h3>
              <div className="form-grid">
                {selectField("accessibility", "Accessibility Arrangements", ["Available", "Not Available"])}
                {selectField("weatherPlan", "Weather Contingency Plan", ["Prepared", "Not Prepared"])}
                {numberField("staff", "Available Event Staff", "People")}
              </div>
            </div>

            <div className="form-actions">
              <button className="secondary-btn" onClick={() => setTab("budget")}>← Back</button>
              <button className="primary-btn" onClick={runAnalysis}>
                ✦ Analyze My Event
              </button>
            </div>
          </section>
        )}

        {tab === "results" && (
          <section className="results">

            {!result?.valid ? (
              <div className="card empty">
                <span>🧠</span>
                <h2>No Analysis Available</h2>
                <p>Complete the event information, budget and service arrangements to start the expert system.</p>
                <button className="primary-btn" onClick={() => setTab("event")}>
                  Start Event Evaluation
                </button>
              </div>
            ) : (
              <>
                <div className={`decision-banner ${result.decisionType}`}>
                  <div className="decision-symbol">
                    {result.decisionType === "success" ? "✓" :
                     result.decisionType === "danger" ? "!" :
                     result.decisionType === "warning" ? "⚠" : "◈"}
                  </div>
                  <div>
                    <span>FINAL EXPERT RECOMMENDATION</span>
                    <h2>{result.decision}</h2>
                    <p>Event: {data.eventName || "Unnamed Event"}</p>
                  </div>
                </div>

                <div className="result-grid">
                  <div className="card score-card">
                    <span>Event Readiness Score</span>
                    <div className="score-circle" style={{
                      "--score": `${result.score * 3.6}deg`
                    }}>
                      <div>
                        <strong>{result.score}</strong>
                        <small>/100</small>
                      </div>
                    </div>
                    <strong>{result.readiness}</strong>
                  </div>

                  <div className="card">
                    <h3>Event Summary</h3>
                    {[
                      ["Event Type", data.eventType],
                      ["Attendees", Number(data.attendees).toLocaleString()],
                      ["Available Budget", money(data.budget)],
                      ["Allocated Budget", money(result.totalAllocated)],
                      ["Remaining Budget", money(result.remaining)],
                      ["Budget Reserve", result.reserve.toFixed(1) + "%"],
                      ["Available Staff", data.staff],
                      ["Suggested Staff", result.recommendedStaff],
                    ].map(([label, value]) => (
                      <div className="detail-row" key={label}>
                        <span>{label}</span>
                        <strong>{value}</strong>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="card">
                  <div className="card-heading">
                    <div>
                      <h3>Budget Analysis</h3>
                      <p>How your event budget is distributed.</p>
                    </div>
                    <span>💰</span>
                  </div>

                  {budgetFields.map(([key, label]) => {
                    const amount = Number(data[key]);
                    const percentage = Number(data.budget) > 0
                      ? amount / Number(data.budget) * 100
                      : 0;

                    return (
                      <div className="budget-row" key={key}>
                        <div>
                          <span>{label}</span>
                          <strong>{money(amount)}</strong>
                        </div>
                        <div className="progress-track">
                          <div style={{ width: `${Math.min(percentage, 100)}%` }} />
                        </div>
                        <small>{percentage.toFixed(1)}%</small>
                      </div>
                    );
                  })}
                </div>

                <div className="card">
                  <div className="card-heading">
                    <div>
                      <h3>Expert System Findings</h3>
                      <p>Rules triggered by your event information.</p>
                    </div>
                    <span>🧠</span>
                  </div>

                  {result.rules.map((rule, index) => (
                    <div className={`rule ${rule.type}`} key={index}>
                      <span className="rule-icon">
                        {rule.type === "success" ? "✓" :
                         rule.type === "danger" ? "!" :
                         rule.type === "warning" ? "⚠" : "i"}
                      </span>
                      <div>
                        <strong>{rule.title}</strong>
                        <p>{rule.message}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {result.risks.length > 0 && (
                  <div className="card risk-card">
                    <h3>⚠ Identified Planning Risks</h3>
                    {result.risks.map((risk, index) => (
                      <p key={index}>{index + 1}. {risk}</p>
                    ))}
                  </div>
                )}

                <div className="card">
                  <div className="card-heading">
                    <div>
                      <h3>Expert Recommendations</h3>
                      <p>Actions suggested by the inference engine.</p>
                    </div>
                    <span>💡</span>
                  </div>

                  {result.recommendations.map((item, index) => (
                    <div className="recommendation" key={index}>
                      <span>{String(index + 1).padStart(2, "0")}</span>
                      <p>{item}</p>
                    </div>
                  ))}
                </div>

                <div className="card">
                  <h3>Event Preparation Checklist</h3>
                  <p className="muted-text">Based on the service status you entered.</p>
                  {result.checklist.map(([label, complete], index) => (
                    <div className="check-row" key={index}>
                      <span className={complete ? "check complete" : "check"}>
                        {complete ? "✓" : "!"}
                      </span>
                      <span>{label}</span>
                      <strong className={complete ? "positive" : "negative"}>
                        {complete ? "Completed" : "Pending"}
                      </strong>
                    </div>
                  ))}
                </div>

                <div className="disclaimer">
                  <strong>Planning note:</strong> This expert system uses predefined planning guidelines. Staff ratios, preparation times and budget reserves are estimates, not universal standards. Actual requirements depend on event complexity, local regulations, venue policies and supplier agreements.
                </div>

                <div className="form-actions">
                  <button className="secondary-btn" onClick={reset}>
                    New Event
                  </button>
                  <button className="primary-btn" onClick={() => setTab("services")}>
                    Edit Event Information
                  </button>
                </div>
              </>
            )}
          </section>
        )}

        <footer>
          <span>EventWise © 2026</span>
          <span>Event Planning Advisor Expert System</span>
        </footer>
      </main>
    </div>
  );
}

function Stat({ icon, label, value, color }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${color}`}>{icon}</div>
      <span>{label}</span>
      <h2>{value}</h2>
      <small>Current event information</small>
    </div>
  );
}
