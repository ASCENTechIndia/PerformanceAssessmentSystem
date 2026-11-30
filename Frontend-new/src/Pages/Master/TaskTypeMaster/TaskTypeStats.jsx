const TaskTypeStats = ({ taskTypes }) => {
  const total = taskTypes.length;
  const active = taskTypes.filter((t) => t.TASKTYPE_ISACTIVE === "Y").length;
  const inactive = taskTypes.filter((t) => t.TASKTYPE_ISACTIVE === "N").length;

  return (
    <div className="kp c3">
      {/* Total Tasks */}
      <div className="k">
        <div className="ki k-ind">
          <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 3 2 8l10 5 10-5z" />
            <path d="m2 13 10 5 10-5" />
          </svg>
        </div>
        <div>
          <div className="l">Total Task Types</div>
          <div className="v">{total}</div>
          <div className="n">
            {total === 0 ? "None created yet" : "Across all statuses"}
          </div>
        </div>
      </div>

      {/* Active Tasks */}
      <div className="k">
        <div className="ki k-grn">
          <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="m5 12 5 5 9-10" />
          </svg>
        </div>
        <div>
          <div className="l">Active</div>
          <div className="v">{active}</div>
          <div className="n">Available for assignment</div>
        </div>
      </div>

      {/* Inactive Tasks */}
      <div className="k">
        <div className="ki k-gry">
          <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </div>
        <div>
          <div className="l">Inactive</div>
          <div className="v">{inactive}</div>
          <div className="n">Hidden from assignment</div>
        </div>
      </div>
    </div>
  );
};

export default TaskTypeStats;
