import React, { useMemo, useState } from "react";
import Card from "../components/Card";
import EmptyState from "../components/EmptyState";
import Modal from "../components/Modal";
import { createSession, deleteSession, listSessions, listSkills, updateSession } from "../data/storage";

function SessionForm({ skills, initial, onSubmit }) {
  const today = new Date().toISOString().slice(0, 10);

  const [date, setDate] = useState(initial?.date || today);
  const [skillId, setSkillId] = useState(initial?.skillId || (skills[0]?.id || ""));
  const [durationMinutes, setDurationMinutes] = useState(String(initial?.durationMinutes ?? 30));
  const [difficulty, setDifficulty] = useState(String(initial?.difficulty ?? 3));
  const [notes, setNotes] = useState(initial?.notes || "");

  const canSave = skills.length > 0;

  return (
    <form
      className="FormGrid"
      onSubmit={(e) => {
        e.preventDefault();
        if (!canSave) return;
        onSubmit({
          date,
          skillId,
          durationMinutes: Number(durationMinutes),
          difficulty: Number(difficulty),
          notes
        });
      }}
    >
      {!skills.length ? (
        <EmptyState
          title="Add a skill first"
          description="Sessions are tied to a skill. Create at least one skill before logging practice."
        />
      ) : null}

      <div className="FormRow2">
        <div>
          <label className="Label">Date</label>
          <input className="Input" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        </div>
        <div>
          <label className="Label">Skill</label>
          <select className="Select" value={skillId} onChange={(e) => setSkillId(e.target.value)} required>
            {skills.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="FormRow2">
        <div>
          <label className="Label">Duration (minutes)</label>
          <input
            className="Input"
            type="number"
            min="5"
            step="5"
            value={durationMinutes}
            onChange={(e) => setDurationMinutes(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="Label">Difficulty (1-5)</label>
          <select className="Select" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="Label">Notes</label>
        <textarea className="TextArea" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="What did you practice? What was hard?" />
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
export default function SessionsPage({ toast }) {
  /** CRUD for practice sessions. */
  const [version, setVersion] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const skills = useMemo(() => listSkills(), [version]);
  const sessions = useMemo(() => listSessions(), [version]);

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (session) => {
    setEditing(session);
    setModalOpen(true);
  };

  const close = () => setModalOpen(false);

  return (
    <>
      <Card
        title="Practice Sessions"
        subtitle="Log focused practice and mock interviews"
        right={
          <button className="Btn BtnPrimary" onClick={openCreate}>
            Add session
          </button>
        }
      >
        {sessions.length ? (
          <table className="Table" aria-label="Sessions table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Skill</th>
                <th>Duration</th>
                <th>Difficulty</th>
                <th style={{ width: 160, textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sessions.map((s) => {
                const skill = skills.find((sk) => sk.id === s.skillId);
                return (
                  <tr key={s.id}>
                    <td style={{ fontWeight: 900 }}>{s.date}</td>
                    <td>{skill ? skill.name : <span style={{ color: "var(--muted)" }}>Unknown</span>}</td>
                    <td style={{ color: "var(--muted)" }}>{s.durationMinutes}m</td>
                    <td>
                      <span className="Badge BadgePrimary">★ {s.difficulty}/5</span>
                    </td>
                    <td>
                      <div className="TableActions">
                        <button className="Btn BtnSmall" onClick={() => openEdit(s)}>
                          Edit
                        </button>
                        <button
                          className="Btn BtnSmall BtnDanger"
                          onClick={() => {
                            deleteSession(s.id);
                            setVersion((v) => v + 1);
                            toast?.push({ variant: "danger", title: "Session deleted", message: s.date });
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
            title="No sessions yet"
            description="Add a session after each practice block to build a habit."
            action={
              <button className="Btn BtnPrimary" onClick={openCreate}>
                Add your first session
              </button>
            }
          />
        )}
      </Card>

      <Modal
        open={modalOpen}
        title={editing ? "Edit session" : "Add session"}
        description="Sessions track time, difficulty, and notes per skill."
        onClose={close}
        footer={
          <button className="Btn" onClick={close}>
            Done
          </button>
        }
      >
        <SessionForm
          skills={skills}
          initial={editing}
          onSubmit={(data) => {
            if (editing) {
              updateSession(editing.id, data);
              toast?.push({ variant: "primary", title: "Session updated", message: data.date });
            } else {
              createSession(data);
              toast?.push({ variant: "accent", title: "Session created", message: data.date });
            }
            setVersion((v) => v + 1);
            setModalOpen(false);
          }}
        />
      </Modal>
    </>
  );
}
