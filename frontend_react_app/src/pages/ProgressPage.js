import React, { useMemo } from "react";
import Card from "../components/Card";
import EmptyState from "../components/EmptyState";
import { BarChart, LineChart } from "../components/Charts";
import { listSessions, listSkills } from "../data/storage";

function dayLabel(isoDate) {
  // isoDate: YYYY-MM-DD
  const d = new Date(`${isoDate}T00:00:00Z`);
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

// PUBLIC_INTERFACE
export default function ProgressPage() {
  /** Progress charts for skill levels and recent practice volume. */
  const skills = useMemo(() => listSkills(), []);
  const sessions = useMemo(() => listSessions(), []);

  const levelBars = useMemo(() => {
    const top = [...skills].sort((a, b) => a.name.localeCompare(b.name));
    return {
      labels: top.map((s) => (s.name.length > 14 ? `${s.name.slice(0, 14)}…` : s.name)),
      values: top.map((s) => Number(s.level || 0))
    };
  }, [skills]);

  const practiceLine = useMemo(() => {
    // last 14 days, minutes per day
    const days = Array.from({ length: 14 }).map((_, i) => {
      const d = new Date(Date.now() - (13 - i) * 86400000);
      return d.toISOString().slice(0, 10);
    });

    const byDay = new Map(days.map((d) => [d, 0]));
    sessions.forEach((s) => {
      if (byDay.has(s.date)) {
        byDay.set(s.date, byDay.get(s.date) + Number(s.durationMinutes || 0));
      }
    });

    return days.map((d) => ({ xLabel: dayLabel(d), y: byDay.get(d) || 0 }));
  }, [sessions]);

  return (
    <div className="Grid Grid2">
      <Card title="Skill levels" subtitle="Current levels across tracked skills">
        {skills.length ? (
          <BarChart values={levelBars.values} labels={levelBars.labels} />
        ) : (
          <EmptyState title="No skills data" description="Add skills to view a levels chart." />
        )}
      </Card>

      <Card title="Practice minutes" subtitle="Last 14 days (minutes/day)">
        {sessions.length ? (
          <LineChart points={practiceLine} />
        ) : (
          <EmptyState title="No sessions data" description="Log sessions to see practice volume over time." />
        )}
      </Card>

      <Card title="Targets" subtitle="Compare current vs target levels">
        {skills.length ? (
          <table className="Table" aria-label="Targets table">
            <thead>
              <tr>
                <th>Skill</th>
                <th>Current</th>
                <th>Target</th>
              </tr>
            </thead>
            <tbody>
              {skills.map((s) => (
                <tr key={s.id}>
                  <td style={{ fontWeight: 900 }}>{s.name}</td>
                  <td>
                    <span className="Badge BadgePrimary">★ {s.level}/5</span>
                  </td>
                  <td>
                    <span className="Badge BadgeAccent">→ {s.targetLevel}/5</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <EmptyState title="No targets yet" description="Set target levels on your skills." />
        )}
      </Card>

      <Card title="Next actions" subtitle="Simple suggestions based on your data">
        <div style={{ color: "var(--muted)", fontSize: 13, lineHeight: 1.6 }}>
          <ul style={{ margin: 0, paddingLeft: 18 }}>
            <li>After each session, add 1 feedback item (strength + next improvement).</li>
            <li>Pick 1 active goal and schedule 3 short sessions this week.</li>
            <li>Update a skill level only when you can demonstrate it consistently.</li>
          </ul>
        </div>
      </Card>
    </div>
  );
}
