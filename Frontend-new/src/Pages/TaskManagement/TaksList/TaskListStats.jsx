import { useMemo } from "react";
import { ListTodo, CheckCircle2, UserX, CirclePlay, UserRoundCheck } from "lucide-react";

const TaskListStats = ({ tasks }) => {
  const stats = useMemo(() => ({
    total: tasks.length,
    progress: tasks.filter((t) => t.statusName === "In Progress").length,
    notAssigned: tasks.filter((t) => t.statusName === "Not Assigned").length,
    completedTasks: tasks.filter((t) => t.statusName === "Completed").length,
    assignedTasks: tasks.filter((t) => t.statusName === "Assigned").length
  }), [tasks]);


  return (
    <div className="kp">
      <div className="k">
        <div className="ki k-ind"><ListTodo className="i" /></div>
        <div>
          <div className="l">Total Tasks</div>
          <div className="v">{stats.total}</div>
          <div className="n">Created by you</div>
        </div>
      </div>
      <div className="k">
        <div className="ki k-pink"><UserRoundCheck className="i" /></div>
        <div>
          <div className="l">Assigned</div>
          <div className="v">{stats.assignedTasks}</div>
          <div className="n">Task assigned</div>
        </div>
      </div>
      {/* <div className="k">
        <div className="ki k-vio"><CirclePlay className="i" /></div>
        <div>
          <div className="l">In Progress</div>
          <div className="v">{stats.progress}</div>
          <div className="n">Being worked on</div>
        </div>
      </div> */}
      <div className="k">
        <div className="ki k-red"><UserX className="i" /></div>
        <div>
          <div className="l">Not Assigned</div>
          <div className="v">{stats.notAssigned}</div>
          <div className="n">Awaiting assignment</div>
        </div>
      </div>
      <div className="k">
        <div className="ki k-grn"><CheckCircle2 className="i" /></div>
        <div>
          <div className="l">Completed</div>
          <div className="v">{stats.completedTasks}</div>
          <div className="n">Closed</div>
        </div>
      </div>
    </div>
  );
};

export default TaskListStats;