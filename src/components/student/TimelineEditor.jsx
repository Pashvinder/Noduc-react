/*
 * Controlled timeline milestone editor allowing adding and removing own entries.
 * Course concept: Controlled inputs, immutable list updates, accessible labels.
 */
import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import Input from '../Input.jsx';
import Button from '../Button.jsx';

function TimelineEditor({ entries = [], onChange }) {
  const [date, setDate] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  function handleAdd() {
    if (!date || !title.trim()) return;
    onChange([...entries, { date, title: title.trim(), description: description.trim() }]);
    setDate('');
    setTitle('');
    setDescription('');
  }

  function handleRemove(idx) {
    onChange(entries.filter((_, i) => i !== idx));
  }

  return (
    <div className="portal-panel">
      <div className="editor-inline-form">
        <Input id="tl-date" label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        <Input id="tl-title" label="Milestone" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Milestone title" />
        <Button type="button" variant="secondary" size="small" onClick={handleAdd}>
          <Plus size={15} />
          <span>Add</span>
        </Button>
      </div>
      <Input id="tl-desc" label="Description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Short note" />

      <div className="editor-list">
        {entries.map((entry, idx) => (
          <div key={`${entry.date}-${idx}`} className="editor-row">
            <div>
              <strong className="tabular-nums">{entry.date}</strong> · {entry.title}
              {entry.description && <p className="goal-note">{entry.description}</p>}
            </div>
            <Button type="button" variant="ghost" size="small" onClick={() => handleRemove(idx)} ariaLabel={`Remove ${entry.title}`}>
              <Trash2 size={15} />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default TimelineEditor;
