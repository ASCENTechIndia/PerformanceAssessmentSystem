const oracledb = require("oracledb");
const { getConnection } = require("../../config/database");

async function AOPT_TASKTYPE_INSUPD(req, res) {
  let connection;
  try {
    const payload = req.body;
    connection = await getConnection();

    const query = `BEGIN
      AOPT_TASKTYPE_INSUPD
        (
            :IN_MODE,               
            :IN_TASKTYPE_ID,        
            :IN_TASKTYPE_NAME,  
            :IN_TASKTYPE_ULBID,     
            :IN_TASKTYPE_DESC,      
            :IN_TASKTYPE_ISACTIVE,  
            :IN_USERID,
            :out_ErrorCode,         
            :out_ErrorMsg
        );
      END;`;

    const bind = {
      IN_MODE: Number(payload.IN_MODE),
      IN_TASKTYPE_ID:
        payload.IN_TASKTYPE_ID === null || payload.IN_TASKTYPE_ID === undefined
          ? 0
          : Number(payload.IN_TASKTYPE_ID),
      IN_TASKTYPE_NAME: payload.IN_TASKTYPE_NAME,
      IN_TASKTYPE_ULBID: Number(payload.IN_TASKTYPE_ULBID),
      IN_TASKTYPE_DESC: payload.IN_TASKTYPE_DESC ?? "",
      IN_TASKTYPE_ISACTIVE: payload.IN_TASKTYPE_ISACTIVE,
      IN_USERID: payload.IN_USERID,
      out_ErrorCode: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
      out_ErrorMsg: {
        dir: oracledb.BIND_OUT,
        type: oracledb.STRING,
        maxSize: 4000,
      },
    };

    const result = await connection.execute(query, bind, { autoCommit: true });

    res.json({
      success: true,
      errorCode: result.outBinds.out_ErrorCode,
      errorMessage: result.outBinds.out_ErrorMsg,
    });
  } catch (error) {
    console.error("AOPT_TASKTYPE_INSUPD error:", error);
    res.status(500).json({ success: false, message: error.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error("Error closing DB connection:", err);
      }
    }
  }
}

async function getTaskTypeList(req, res) {
  let connection;
  try {
    connection = await getConnection();

    const query = `select * from view_TASKTYPE_list`;

    const result = await connection.execute(
      query,
      {},
      { outFormat: oracledb.OUT_FORMAT_OBJECT },
    );

    res.json({
      success: true,
      data: result.rows || [],
    });
  } catch (error) {
    console.error("getTaskTypeList error:", error);
    res.status(500).json({ success: false, message: error.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error("Error closing DB connection:", err);
      }
    }
  }
}

async function getDepartmentDropdown(req, res) {
  let connection;
  try {
    connection = await getConnection();

    const query = `SELECT a.dept_id, a.dept_name FROM view_dept_list a`;

    const result = await connection.execute(
      query,
      {},
      { outFormat: oracledb.OUT_FORMAT_OBJECT },
    );

    res.json({
      success: true,
      data: result.rows || [],
    });
  } catch (error) {
    console.error("getDepartmentDropdown error:", error);
    res.status(500).json({ success: false, message: error.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error("Error closing DB connection:", err);
      }
    }
  }
}

async function getEmployeeDropdown(req, res) {
  let connection;
  try {
    connection = await getConnection();

    const { ulbId, deptId } = req.query;
    if (!ulbId) {
      return res.json({ success: false, errorMessage: "UlbId is required" });
    }
    if (!deptId) {
      return res.json({ success: false, errorMessage: "Dept Id is required" });
    }

    const query = `SELECT * FROM view_employee_list WHERE ulbid = :ulbId AND deptid = :deptId`;

    const bind = {
      ulbId: Number(ulbId),
      deptId: Number(deptId),
    };

    const result = await connection.execute(query, bind, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
    });

    res.json({
      success: true,
      data: result.rows || [],
    });
  } catch (error) {
    console.error("getEmployeeDropdown error:", error);
    res.status(500).json({ success: false, message: error.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error("Error closing DB connection:", err);
      }
    }
  }
}

async function AOPT_EMPLOYEE_MAPPING_INSUPD(req, res) {
  let connection;
  try {
    const payload = req.body;
    connection = await getConnection();

    const query = `BEGIN
      aopt_employee_mapping_insupd
        (
            :IN_MODE,               
            :IN_ULBID,        
            :IN_EMPLOYEE_ID,  
            :IN_REPORTINGTO,     
            :IN_ISACTIVE,      
            :IN_USERID,  
            :out_ErrorCode,         
            :out_ErrorMsg
        );
      END;`;

    const bind = {
      IN_MODE: Number(payload.IN_MODE),
      IN_ULBID: Number(payload.IN_ULBID),
      IN_EMPLOYEE_ID: Number(payload.IN_EMPLOYEE_ID),

      IN_REPORTINGTO: Number(payload.IN_REPORTINGTO),

      IN_ISACTIVE: payload.IN_ISACTIVE,
      IN_USERID: payload.IN_USERID,
      out_ErrorCode: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
      out_ErrorMsg: {
        dir: oracledb.BIND_OUT,
        type: oracledb.STRING,
        maxSize: 4000,
      },
    };

    const result = await connection.execute(query, bind, { autoCommit: true });

    res.json({
      success: true,
      errorCode: result.outBinds.out_ErrorCode,
      errorMessage: result.outBinds.out_ErrorMsg,
    });
  } catch (error) {
    console.error("AOPT_EMPLOYEE_MAPPING_INSUPD error:", error);
    res.status(500).json({ success: false, message: error.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error("Error closing DB connection:", err);
      }
    }
  }
}

async function getEmployeeHierarchyDropdown(req, res) {
  let connection;

  try {
    connection = await getConnection();

    const { rootEmpId } = req.query;

    if (!rootEmpId) {
      return res.json({
        success: false,
        errorMessage: "Root Employee Id is required",
      });
    }

    const query = `
      SELECT
        emp_id,
        emp_name
      FROM view_employee_hierarchy_list
      WHERE root_emp_id = :rootEmpId
      ORDER BY hierarchy_level
    `;

    const bind = {
      rootEmpId: Number(rootEmpId),
    };

    const result = await connection.execute(query, bind, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
    });

    res.json({
      success: true,
      data: result.rows || [],
    });

  } catch (error) {
    console.error("getEmployeeHierarchyDropdown error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });

  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error("Error closing DB connection:", err);
      }
    }
  }
}

async function getTaskSearch(req, res) {
  let connection;

  try {
    connection = await getConnection();

    const { fromDate, toDate, employeeId } = req.query;

    if (!fromDate) {
      return res.json({
        success: false,
        errorMessage: "From Date is required",
      });
    }

    if (!toDate) {
      return res.json({
        success: false,
        errorMessage: "To Date is required",
      });
    }

    if (!employeeId) {
      return res.json({
        success: false,
        errorMessage: "Employee Id is required",
      });
    }

    const query = `
      SELECT *
      FROM view_Task_Assignment_Register
      WHERE TRUNC(insdt) BETWEEN TO_DATE(:fromDate, 'DD-MON-YYYY')
                            AND TO_DATE(:toDate, 'DD-MON-YYYY')
        AND assignedto_empid = :employeeId
      ORDER BY insdt DESC
    `;

    const bind = {
      fromDate,
      toDate,
      employeeId: employeeId,
    };

    const result = await connection.execute(query, bind, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
    });

    res.json({
      success: true,
      data: result.rows || [],
    });

  } catch (error) {
    console.error("getTaskSearch error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });

  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error("Error closing DB connection:", err);
      }
    }
  }
}

module.exports = {
  AOPT_TASKTYPE_INSUPD,
  getTaskTypeList,
  getDepartmentDropdown,
  getEmployeeDropdown,
  AOPT_EMPLOYEE_MAPPING_INSUPD,
  getEmployeeHierarchyDropdown,
  getTaskSearch
};
