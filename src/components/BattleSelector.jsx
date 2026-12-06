/*
 * Student selector card with narrower dropdown and synced roll-number search.
 * Course concept: Controlled inputs, form submit, lifting state up.
 */
import { Search } from 'lucide-react';
import Select from './Select.jsx';
import '../styles/BattleSelector.css';

function BattleSelector({
  id,
  label,
  selectedId,
  options,
  rollInput,
  rollError,
  onSelectChange,
  onRollInputChange,
  onRollSubmit,
}) {
  function handleSubmit(event) {
    event.preventDefault();
    onRollSubmit();
  }

  return (
    <div className="card battle-picker">
      <div className="battle-picker-controls">
        <div className="battle-select-wrap">
          <Select
            id={id}
            label={label}
            value={selectedId}
            onChange={(event) => onSelectChange(event.target.value)}
            options={options}
          />
        </div>
        <form className="battle-roll-form" onSubmit={handleSubmit} noValidate>
          <label htmlFor={`${id}-roll`} className="sr-only">
            {label} roll number
          </label>
          <div className="battle-roll-group">
            <input
              id={`${id}-roll`}
              type="text"
              value={rollInput}
              onChange={(event) => onRollInputChange(event.target.value)}
              placeholder="Roll no."
              className="battle-roll-input"
            />
            <button
              type="submit"
              className="battle-roll-btn"
              aria-label={`Find ${label} by roll number`}
            >
              <Search size={15} />
            </button>
          </div>
          {rollError && (
            <span className="battle-roll-error" role="alert">
              {rollError}
            </span>
          )}
        </form>
      </div>
    </div>
  );
}

export default BattleSelector;
