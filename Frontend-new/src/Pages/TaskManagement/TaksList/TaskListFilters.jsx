import { Search, X } from "lucide-react";

const TaskListFilters = ({ filters, onFilterChange, onClear, taskTypes, statusOptions }) => {
  const hasActive = Object.values(filters).some((v) => v !== "");

  return (
    <div className="card">
      <div className="fh">FILTERS</div>
      <div className="fl">
        <div className="iwrap" style={{ flex: 1 }}>
          <Search className="i" />
          <input
            className="input"
            type="text"
            placeholder="Search Task title or ID"
            value={filters.search}
            onChange={(e) => onFilterChange("search", e.target.value)}
          />
        </div>
        <select
          className="input"
          style={{ width: "220px" }}
          value={filters.status}
          onChange={(e) => onFilterChange("status", e.target.value)}
        >
          <option value="">All Statuses</option>
          {statusOptions?.map((p) => (
            <option key={p.value} value={p.value}>{p.label}</option>
          ))}
        </select>
        {hasActive && (
          <button className="btn g" type="button" onClick={onClear}>
            <X size={16} /> Clear
          </button>
        )}
      </div>
    </div>
  );
};

export default TaskListFilters;