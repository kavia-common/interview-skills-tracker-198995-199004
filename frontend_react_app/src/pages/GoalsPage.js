import React, { useMemo, useState } from "react";
import Card from "../components/Card";
import EmptyState from "../components/EmptyState";
import Modal from "../components/Modal";
import { createGoal, deleteGoal, listGoals, listSkills, updateGoal } from "../data/storage";

function GoalForm({ skills, initial, onSubmit }) {
  const today = new Date().toISOString().slice(0, 10);

  const [title, setTitle] = useState(initial?.title || "");
  const [skillId, setSkillId] = useState(initial?.skillId || (skills[0]?.id || ""));
  const [targetDate, setTargetDate] = useState(initial?.targetDate || today);
  const [targetLevel, setTargetLevel] = useState(String(initial?.targetLevel ?? 3));
  const [status, setStatus] = useState(initial?.status || "active");
  const [notes, setNotes] = useState(initial?.notes || "");

  return (
    <form
      className="FormGrid"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({
          title,
          skillId,
          targetDate,
          targetLevel: Number(targetLevel),
          status,
          notes
        });
      }}
    >
      <div>
        <label className="Label">Goal title</label>
        <input className="Input" value={title} onChange={(e) => setTitle(e.target.value)} required placeholder="e.g., Finish 5 system design drills" />
      </div>

      <div className="FormRow2">
        <div>
          <label className="Label">Skill (optional)</label>
          <select className="Select" value={skillId} onChange={(e) => setSkillId(e.target.value)}>
            <option value="">None</option>
            {skills.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="Label">Target date</label>
          <input className="Input" type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} required />
        </div>
      </div>

      <div className="FormRow2">
        <div>
          <label className="Label">Target level (1-5)</label>
          <select className="Select" value={targetLevel} onChange={(e) => setTargetLevel(e.target.value)}>
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="Label">Status</label>
          <select className="Select" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="active">Active</option>
            <option value="done">Done</option>
          </select>
        </div>
      </div>

      <div>
        <label className="Label">Notes</label>
        <textarea className="TextArea" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Definition of done, checklist, etc." />
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
        <button type="submit" className="Btn BtnPrimary">
          Save
        </button>
      </div>
    </form>
  );
}

// PUBLIC_INTERFACE
export default function GoalsPage({ toast }) {
  /** CRUD for goals. */
  const [version, setVersion] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const skills = useMemo(() => listSkills(), [version]);
  const goals = useMemo(() => listGoals(), [version]);

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (goal) => {
    setEditing(goal);
    setModalOpen(true);
  };

  const close = () => setModalOpen(false);

  return (
    <>
      <Card
        title="Goals"
        subtitle="Turn intention into plan"
        right={
          <button className="Btn BtnPrimary" onClick={openCreate}>
            Add goal
          </button>
        }
      >
        {goals.length ? (
          <table className="Table" aria-label="Goals table">
            <thead>
              <tr>
                <th>Goal</th>
                <th>Skill</th>
                <th>Target</th>
                <th>Status</th>
                <th style={{ width: 200, textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {goals.map((g) => {
                const sk = skills.find((s) => s.id === g.skillId);
                return (
                  <tr key={g.id}>
                    <td style={{ fontWeight: 900 }}>{g.title}</td>
                    <td style={{ color: "var(--muted)" }}>{sk ? sk.name : g.skillId ? "Unknown" : "—"}</td>
                    <td style={{ color: "var(--muted)" }}>
                      {g.targetDate} · level {g.targetLevel}
                    </td>
                    <td>
                      {g.status === "done" ? (
                        <span className="Badge BadgeAccent">Done</span>
                      ) : (
                        <span className="Badge BadgePrimary">Active</span>
                      )}
                    </td>
                    <td>
                      <div className="TableActions">
                        <button className="Btn BtnSmall" onClick={() => openEdit(g)}>
                          Edit
                        </button>
                        <button
                          className="Btn BtnSmall"
                          onClick={() => {
                            updateGoal(g.id, { status: g.status === "done" ? "active" : "done" });
                            setVersion((v) => v + 1);
                            toast?.push({
                              variant: "primary",
                              title: "Goal updated",
                              message: g.status === "done" ? "Marked active" : "Marked done"
                            });
                          }}
                        >
                          Toggle
                        </button>
                        <button
                          className="Btn BtnSmall BtnDanger"
                          onClick={() => {
                            deleteGoal(g.id);
                            setVersion((v) => v + 1);
                            toast?.push({ variant: "danger", title: "Goal deleted", message: g.title });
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
            title="No goals yet"
            description="Add a goal to focus your next practice cycle."
            action={
              <button className="Btn BtnPrimary" onClick={openCreate}>
                Add your first goal
              </button>
            }
          />
        )}
      </Card>

      <Modal
        open={modalOpen}
        title={editing ? "Edit goal" : "Add goal"}
        description="Goals help you stay consistent and measurable."
        onClose={close}
        footer={
          <button className="Btn" onClick={close}>
            Done
          </button>
        }
      >
        <GoalForm
          skills={skills}
          initial={editing}
          onSubmit={(data) => {
            if (editing) {
              updateGoal(editing.id, data);
              toast?.push({ variant: "primary", title: "Goal updated", message: editing.title });
            } else {
              createGoal(data);
              toast?.push({ variant: "accent", title: "Goal created", message: data.title });
            }
            setVersion((v) => v + 1);
            setModalOpen(false);
          }}
        />
      </Modal>
    </>
  );
}
