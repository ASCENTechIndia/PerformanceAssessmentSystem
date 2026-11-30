import { Search, RotateCcw } from "lucide-react";

const TaskTypeFilters = ({ filters, onFilterChange, onClear }) => {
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
            placeholder="Search task type name…"
            value={filters.name}
            onChange={(e) => onFilterChange("name", e.target.value)}
          />
        </div>

        <select
          className="input"
          style={{ width: "220px" }}
          value={filters.status}
          onChange={(e) => onFilterChange("status", e.target.value)}
        >
          <option value="">All statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>

        {hasActive && (
          <button className="btn g" type="button" onClick={onClear}>
            <RotateCcw className="i" />
            Clear
          </button>
        )}
      </div>
    </div>
  );
};

export default TaskTypeFilters;
