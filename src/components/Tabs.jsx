/*
 * Reusable tab bar component for switching between profile sections.
 * Course concept: Controlled UI component, ARIA tab roles, .map() lists.
 */
import '../styles/Tabs.css';

function Tabs({ tabs, activeTab, onTabChange }) {
  return (
    <div className="tabs-bar" role="tablist" aria-label="Profile sections">
      {tabs.map((tab) => {
        const isSelected = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isSelected}
            onClick={() => onTabChange(tab.id)}
            className={isSelected ? 'tab-btn tab-btn-active' : 'tab-btn'}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

export default Tabs;
