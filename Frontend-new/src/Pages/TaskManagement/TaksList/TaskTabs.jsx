const TAB_CONFIG = [
  { key: "my-task", label: "My Task" },
  { key: "assigned-by-me", label: "Created/Assigned By Me" },
];

const TaskTabs = ({ counts, activeTab, onChange }) => {
  return (
    <div className="tabbar">
      {TAB_CONFIG.map((tab) => {
        const isActive = activeTab === tab.key;
        const count = counts[tab.key] ?? 0;
        return (
          <button
            key={tab.key}
            onClick={() => onChange(tab.key)}
            className={`tb ${isActive ? "on" : ""}`}
          >
            {tab.label}
            <em>{count}</em>
          </button>
        );
      })}
    </div>
  );
};

export default TaskTabs;