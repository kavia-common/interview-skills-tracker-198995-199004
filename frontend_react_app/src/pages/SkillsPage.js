import React, { useMemo, useState } from "react";
import Card from "../components/Card";
import EmptyState from "../components/EmptyState";
import Modal from "../components/Modal";
import { createSkill, deleteSkill, listSkills, updateSkill } from "../data/storage";

function SkillForm({ initial, onSubmit }) {
  const [name, setName] = useState(initial?.name || "");
  const [category, setCategory] = useState(initial?.category || "General");
  const [level, setLevel] = useState(String(initial?.level ?? 2));
  const [targetLevel, setTargetLevel] = useState(String(initial?.targetLevel ?? 4));
  const [notes, setNotes] = useState(initial?.notes || "");

  return (
    <form
      className="FormGrid"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({
          name,
          category,
          level: Number(level),
          targetLevel: Number(targetLevel),
          notes
        });
      }}
    >
      <div>
        <label className="Label">Skill name</label>
        <input className="Input" value={name} onChange={(e) => setName(e.target.value)} required placeholder="e.g., System design" />
      </div>

      <div className="FormRow2">
        <div>
          <label className="Label">Category</label>
          <input className="Input" value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Technical / Behavioral / Communication" />
        </div>
        <div>
          <label className="Label">Current level (1-5)</label>
          <select className="Select" value={level} onChange={(e) => setLevel(e.target.value)}>
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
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
          <label className="Label">Notes</label>
          <input className="Input" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="What does good look like?" />
        </div>
      </div>

      <p className="HelpText">Tip: Keep the target realistic for the next 2-4 weeks.</p>

      <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
        <button type="submit" className="Btn BtnPrimary">
          Save
        </button>
      </div>
    </form>
  );
}

// PUBLIC_INTERFACE
export default function SkillsPage({ toast }) {
  /** CRUD for skills with localStorage persistence. */
  const [version, setVersion] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const skills = useMemo(() => listSkills(), [version]);

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (skill) => {
    setEditing(skill);
    setModalOpen(true);
  };

  const close = () => setModalOpen(false);

  return (
    <>
      <Card
        title="Skills"
        subtitle="Track what you're improving"
        right={
          <button className="Btn BtnPrimary" onClick={openCreate}>
            Add skill
          </button>
        }
      >
        {skills.length ? (
          <table className="Table" aria-label="Skills table">
            <thead>
              <tr>
                <th>Skill</th>
                <th>Category</th>
                <th>Level</th>
                <th>Target</th>
                <th style={{ width: 160, textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {skills.map((s) => (
                <tr key={s.id}>
                  <td style={{ fontWeight: 900 }}>{s.name}</td>
                  <td style={{ color: "var(--muted)" }}>{s.category}</td>
                  <td>
                    <span className="Badge BadgePrimary">★ {s.level}/5</span>
                  </td>
                  <td>
                    <span className="Badge BadgeAccent">→ {s.targetLevel}/5</span>
                  </td>
                  <td>
                    <div className="TableActions">
                      <button className="Btn BtnSmall" onClick={() => openEdit(s)}>
                        Edit
                      </button>
                      <button
                        className="Btn BtnSmall BtnDanger"
                        onClick={() => {
                          deleteSkill(s.id);
                          setVersion((v) => v + 1);
                          toast?.push({ variant: "danger", title: "Skill deleted", message: s.name });
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <EmptyState
            title="No skills yet"
            description="Add a skill to start tracking levels and goals."
            action={
              <button className="Btn BtnPrimary" onClick={openCreate}>
                Add your first skill
              </button>
            }
          />
        )}
      </Card>

      <Modal
        open={modalOpen}
        title={editing ? "Edit skill" : "Add skill"}
        description="Skills are your long-term areas of improvement."
        onClose={close}
        footer={
          <button className="Btn" onClick={close}>
            Done
          </button>
        }
      >
        <SkillForm
          initial={editing}
          onSubmit={(data) => {
            if (editing) {
              updateSkill(editing.id, data);
              toast?.push({ variant: "primary", title: "Skill updated", message: editing.name });
            } else {
              createSkill(data);
              toast?.push({ variant: "accent", title: "Skill created", message: data.name });
            }
            setVersion((v) => v + 1);
            setModalOpen(false);
          }}
        />
      </Modal>
    </>
  );
}
