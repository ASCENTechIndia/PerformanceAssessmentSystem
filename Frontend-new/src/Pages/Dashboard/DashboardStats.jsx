import { ListTodo, CheckCircle2, UserX, PlayCircle } from "lucide-react";

const DashboardStats = ({ stats }) => {
  return (
    <div className="kp">
      <div className="k">
        <div className="ki k-ind">
          <ListTodo className="i" />
        </div>
        <div>
          <div className="l">Total Tasks</div>
          <div className="v">{stats.total}</div>
          <div className="n">All tasks in your scope</div>
        </div>
      </div>

      <div className="k">
        <div className="ki k-grn">
          <CheckCircle2 className="i" />
        </div>
        <div>
          <div className="l">Completed</div>
          <div className="v">{stats.completed}</div>
          <div className="n">Successfully closed</div>
        </div>
      </div>

      <div className="k">
        <div className="ki k-vio">
          <PlayCircle className="i" />
        </div>
        <div>
          <div className="l">In Progress</div>
          <div className="v">{stats.inProgress}</div>
          <div className="n">Currently being worked on</div>
        </div>
      </div>

      <div className="k">
        <div className="ki k-red">
          <UserX className="i" />
        </div>
        <div>
          <div className="l">Not Assigned</div>
          <div className="v">{stats.notAssigned}</div>
          <div className="n">Awaiting assignment</div>
        </div>
      </div>
    </div>
  );
};

export default DashboardStats;
