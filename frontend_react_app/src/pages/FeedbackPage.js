import React, { useMemo, useState } from "react";
import Card from "../components/Card";
import EmptyState from "../components/EmptyState";
import Modal from "../components/Modal";
import { createFeedback, deleteFeedback, listFeedback, listSessions, listSkills, updateFeedback } from "../data/storage";

function FeedbackForm({ sessions, skills, initial, onSubmit }) {
  const today = new Date().toISOString().slice(0, 10);

  const [date, setDate] = useState(initial?.date || today);
  const [sessionId, setSessionId] = useState(initial?.sessionId || (sessions[0]?.id || ""));
  const [source, setSource] = useState(initial?.source || "Peer");
  const [sentiment, setSentiment] = useState(initial?.sentiment || "neutral");
  const [strengths, setStrengths] = useState(initial?.strengths || "");
  const [improvements, setImprovements] = useState(initial?.improvements || "");

  const canSave = sessions.length > 0;

  const sessionSkillName = useMemo(() => {
    const ses = sessions.find((s) => s.id === sessionId);
    const sk = skills.find((x) => x.id === ses?.skillId);
    return sk?.name || "";
  }, [sessions, skills, sessionId]);

  return (
    <form
      className="FormGrid"
      onSubmit={(e) => {
        e.preventDefault();
        if (!canSave) return;
        onSubmit({
          date,
          sessionId,
          source,
          sentiment,
          strengths,
          improvements
        });
      }}
    >
      {!sessions.length ? (
        <EmptyState
          title="Add a session first"
          description="Feedback is linked to a specific practice session."
        />
      ) : null}

      <div className="FormRow2">
        <div>
          <label className="Label">Date</label>
          <input className="Input" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        </div>
        <div>
          <label className="Label">Session</label>
          <select className="Select" value={sessionId} onChange={(e) => setSessionId(e.target.value)} required>
            {sessions.map((s) => {
              const sk = skills.find((x) => x.id === s.skillId);
              const label = `${s.date} — ${sk?.name || "Unknown"}`;
              return (
                <option key={s.id} value={s.id}>
                  {label}
                </option>
              );
            })}
          </select>
          {sessionSkillName ? <p className="HelpText">Skill: {sessionSkillName}</p> : null}
        </div>
      </div>

      <div className="FormRow2">
        <div>
          <label className="Label">Source</label>
          <input className="Input" value={source} onChange={(e) => setSource(e.target.value)} placeholder="Self / Peer / Mentor" />
        </div>
        <div>
          <label className="Label">Sentiment</label>
          <select className="Select" value={sentiment} onChange={(e) => setSentiment(e.target.value)}>
            <option value="positive">Positive</option>
            <option value="neutral">Neutral</option>
            <option value="negative">Needs work</option>
          </select>
        </div>
      </div>

      <div>
        <label className="Label">Strengths</label>
        <textarea className="TextArea" value={strengths} onChange={(e) => setStrengths(e.target.value)} placeholder="What went well?" />
      </div>

      <div>
        <label className="Label">Improvements</label>
        <textarea className="TextArea" value={improvements} onChange={(e) => setImprovements(e.target.value)} placeholder="What to change next time?" />
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
        <button type="submit" className="Btn BtnPrimary" disabled={!canSave}>
          Save
        </button>
      </div>
    </form>
  );
}

// PUBLIC_INTERFACE
export default function FeedbackPage({ toast }) {
  /** CRUD for feedback entries connected to sessions. */
  const [version, setVersion] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const skills = useMemo(() => listSkills(), [version]);
  const sessions = useMemo(() => listSessions(), [version]);
  const feedback = useMemo(() => listFeedback(), [version]);

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setModalOpen(true);
  };

  const close = () => setModalOpen(false);

  const sentimentBadge = (s) => {
    if (s === "positive") return <span className="Badge BadgeAccent">Positive</span>;
    if (s === "negative") return <span className="Badge">Needs work</span>;
    return <span className="Badge BadgePrimary">Neutral</span>;
  };

  return (
    <>
      <Card
        title="Feedback"
        subtitle="Capture what to keep and what to change"
        right={
          <button className="Btn BtnPrimary" onClick={openCreate}>
            Add feedback
          </button>
        }
      >
        {feedback.length ? (
          <table className="Table" aria-label="Feedback table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Session</th>
                <th>Source</th>
                <th>Sentiment</th>
                <th style={{ width: 160, textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {feedback.map((f) => {
                const ses = sessions.find((s) => s.id === f.sessionId);
                const sk = skills.find((x) => x.id === ses?.skillId);
                const sessionLabel = ses ? `${ses.date} — ${sk?.name || "Unknown"}` : "Unknown session";

                return (
                  <tr key={f.id}>
                    <td style={{ fontWeight: 900 }}>{f.date}</td>
                    <td style={{ color: "var(--muted)" }}>{sessionLabel}</td>
                    <td>{f.source}</td>
                    <td>{sentimentBadge(f.sentiment)}</td>
                    <td>
                      <div className="TableActions">
                        <button className="Btn BtnSmall" onClick={() => openEdit(f)}>
                          Edit
                        </button>
                        <button
                          className="Btn BtnSmall BtnDanger"
                          onClick={() => {
                            deleteFeedback(f.id);
                            setVersion((v) => v + 1);
                            toast?.push({ variant: "danger", title: "Feedback deleted", message: f.date });
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <EmptyState
            title="No feedback yet"
            description="After each session, record strengths + next improvements."
            action={
              <button className="Btn BtnPrimary" onClick={openCreate}>
                Add your first feedback
              </button>
            }
          />
        )}
      </Card>

      <Modal
        open={modalOpen}
        title={editing ? "Edit feedback" : "Add feedback"}
        description="Feedback is easiest when tied to a specific session."
        onClose={close}
        footer={
          <button className="Btn" onClick={close}>
            Done
          </button>
        }
      >
        <FeedbackForm
          sessions={sessions}
          skills={skills}
          initial={editing}
          onSubmit={(data) => {
            if (editing) {
              updateFeedback(editing.id, data);
              toast?.push({ variant: "primary", title: "Feedback updated", message: data.date });
            } else {
              createFeedback(data);
              toast?.push({ variant: "accent", title: "Feedback created", message: data.date });
            }
            setVersion((v) => v + 1);
            setModalOpen(false);
          }}
        />
      </Modal>
    </>
  );
}
