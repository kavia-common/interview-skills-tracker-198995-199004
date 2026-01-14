import React, { useMemo } from "react";
import Card from "../components/Card";
import EmptyState from "../components/EmptyState";
import { BarChart } from "../components/Charts";
import { computeDashboardMetrics, listGoals, listSessions, listSkills } from "../data/storage";

// PUBLIC_INTERFACE
export default function DashboardPage() {
  /** Landing dashboard page with key metrics and quick insights. */
  const metrics = useMemo(() => computeDashboardMetrics(), []);
  const skills = useMemo(() => listSkills(), []);
  const sessions = useMemo(() => listSessions(), []);
  const goals = useMemo(() => listGoals(), []);

  const recentSessions = sessions.slice(0, 5);

  const topSkillBars = useMemo(() => {
    const top = [...skills]
      .sort((a, b) => Number(b.level || 0) - Number(a.level || 0))
      .slice(0, 6);

    return {
      labels: top.map((s) => s.name.length > 14 ? `${s.name.slice(0, 14)}…` : s.name),
      values: top.map((s) => Number(s.level || 0))
    };
  }, [skills]);

  const activeGoals = goals.filter((g) => g.status !== "done").slice(0, 4);

  return (
    <div className="Grid" style={{ gridTemplateColumns: "1fr", gap: 14 }}>
      <div className="Grid Grid3">
        <Card
          title="Skills"
          subtitle="Total tracked"
          right={<span className="Badge BadgePrimary">{metrics.totalSkills}</span>}
        >
          <div style={{ color: "var(--muted)", fontSize: 12 }}>
            Average level: <strong>{metrics.avgLevel.toFixed(1)}</strong> / 5
          </div>
        </Card>

        <Card
          title="Practice"
          subtitle="Last 7 days"
          right={<span className="Badge BadgeAccent">{metrics.sessions7} sessions</span>}
        >
          <div style={{ color: "var(--muted)", fontSize: 12 }}>
            Time practiced: <strong>{metrics.minutes7}</strong> minutes
          </div>
        </Card>

        <Card
          title="Goals"
          subtitle="Currently active"
          right={<span className="Badge">{metrics.activeGoals}</span>}
        >
          <div style={{ color: "var(--muted)", fontSize: 12 }}>
            Keep them small and measurable.
          </div>
        </Card>
      </div>

      <div className="Grid Grid2">
        <Card title="Top skill levels" subtitle="Quick snapshot of your strongest skills">
          {skills.length ? (
            <BarChart values={topSkillBars.values} labels={topSkillBars.labels} />
          ) : (
            <EmptyState
              title="No skills yet"
              description="Add your first skill to start tracking progress."
            />
          )}
        </Card>

        <Card title="Active goals" subtitle="Focus areas for the next few weeks">
          {activeGoals.length ? (
            <table className="Table" aria-label="Active goals">
              <thead>
                <tr>
                  <th>Goal</th>
                  <th>Target</th>
                </tr>
              </thead>
              <tbody>
                {activeGoals.map((g) => (
                  <tr key={g.id}>
                    <td style={{ fontWeight: 800 }}>{g.title}</td>
                    <td style={{ color: "var(--muted)" }}>{g.targetDate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <EmptyState
              title="No active goals"
              description="Create a goal to keep practice intentional."
            />
          )}
        </Card>
      </div>

      <Card title="Recent practice sessions" subtitle="Last 5 logged sessions">
        {recentSessions.length ? (
          <table className="Table" aria-label="Recent sessions">
            <thead>
              <tr>
                <th>Date</th>
                <th>Skill</th>
                <th>Duration</th>
                <th>Difficulty</th>
              </tr>
            </thead>
            <tbody>
              {recentSessions.map((s) => {
                const skill = skills.find((sk) => sk.id === s.skillId);
                return (
                  <tr key={s.id}>
                    <td style={{ fontWeight: 800 }}>{s.date}</td>
                    <td>{skill ? skill.name : <span style={{ color: "var(--muted)" }}>Unknown</span>}</td>
                    <td style={{ color: "var(--muted)" }}>{s.durationMinutes}m</td>
                    <td>
                      <span className="Badge BadgePrimary">★ {s.difficulty}/5</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <EmptyState
            title="No sessions yet"
            description="Log a practice session after your next mock interview."
          />
        )}
      </Card>
    </div>
  );
}
