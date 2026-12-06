/*
 * Controlled skills list editor allowing adding and removing skill/level entries.
 * Course concept: Controlled inputs, immutable array updates, callbacks.
 */
import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import Input from '../Input.jsx';
import Button from '../Button.jsx';

function SkillsEditor({ skills = [], onChange }) {
  const [name, setName] = useState('');
  const [level, setLevel] = useState('75');

  function handleAdd(event) {
    event.preventDefault();
    const clean = name.trim();
    if (!clean) return;
    const clamped = Math.max(0, Math.min(100, Number(level) || 0));
    const exists = skills.some((s) => s.name.toLowerCase() === clean.toLowerCase());
    const next = exists
      ? skills.map((s) => (s.name.toLowerCase() === clean.toLowerCase() ? { name: clean, level: clamped } : s))
      : [...skills, { name: clean, level: clamped }];
    onChange(next);
    setName('');
    setLevel('75');
  }

  function handleRemove(skillName) {
    onChange(skills.filter((s) => s.name !== skillName));
  }

  return (
    <div className="portal-panel">
      <div className="editor-inline-form">
        <Input id="skill-name" label="Skill" value={name} onChange={(e) => setName(e.target.value)} placeholder="Skill name" />
        <Input id="skill-level" label="Level (0-100)" type="number" min="0" max="100" value={level} onChange={(e) => setLevel(e.target.value)} placeholder="0 to 100" />
        <Button type="button" variant="secondary" size="small" onClick={handleAdd}>
          <Plus size={15} />
          <span>Add</span>
        </Button>
      </div>
      <div className="editor-list">
        {skills.map((s) => (
          <div key={s.name} className="editor-row">
            <span>{s.name} · <strong className="tabular-nums">{s.level}%</strong></span>
            <Button type="button" variant="ghost" size="small" onClick={() => handleRemove(s.name)} ariaLabel={`Remove ${s.name}`}>
              <Trash2 size={15} />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default SkillsEditor;
