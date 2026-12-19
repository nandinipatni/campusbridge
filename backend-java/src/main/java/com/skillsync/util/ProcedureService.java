package com.skillsync.util;

import org.springframework.jdbc.core.ConnectionCallback;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.sql.CallableStatement;
import java.sql.ResultSet;
import java.sql.ResultSetMetaData;
import java.sql.Types;
import java.util.*;

@Service
public class ProcedureService {
    private final JdbcTemplate jdbc;

    public ProcedureService(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public String callWithOut(String procedure, int input1, String input2, int outIndex) {
        String sql = "{call " + procedure + "(?,?,?)}";
        ConnectionCallback<String> callback = connection -> {
            try (CallableStatement statement = connection.prepareCall(sql)) {
                statement.setInt(1, input1);
                if (input2 == null) statement.setNull(2, Types.VARCHAR);
                else statement.setString(2, input2);
                statement.registerOutParameter(outIndex, Types.VARCHAR);
                statement.execute();
                return statement.getString(outIndex);
            }
        };
        return jdbc.execute(callback);
    }

    public String applyToJob(int studentId, int jobId) {
        return jdbc.execute((ConnectionCallback<String>) connection -> {
            try (CallableStatement statement = connection.prepareCall("{call one_click_apply(?,?,?)}")) {
                statement.setInt(1, studentId);
                statement.setInt(2, jobId);
                statement.registerOutParameter(3, Types.VARCHAR);
                statement.execute();
                return statement.getString(3);
            }
        });
    }

    public String finalizePlacement(int applicationId) {
        return jdbc.execute((ConnectionCallback<String>) connection -> {
            try (CallableStatement statement = connection.prepareCall("{call finalize_placement(?,?)}")) {
                statement.setInt(1, applicationId);
                statement.registerOutParameter(2, Types.VARCHAR);
                statement.execute();
                return statement.getString(2);
            }
        });
    }

    public String updateApplicationStatus(int applicationId, String status) {
        return jdbc.execute((ConnectionCallback<String>) connection -> {
            try (CallableStatement statement = connection.prepareCall("{call update_application_status(?,?,?)}")) {
                statement.setInt(1, applicationId);
                statement.setString(2, status);
                statement.registerOutParameter(3, Types.VARCHAR);
                statement.execute();
                return statement.getString(3);
            }
        });
    }

    public String approveCompany(int companyId, int officerId, String decision) {
        return jdbc.execute((ConnectionCallback<String>) connection -> {
            try (CallableStatement statement = connection.prepareCall("{call approve_company(?,?,?,?)}")) {
                statement.setInt(1, companyId);
                statement.setInt(2, officerId);
                statement.setString(3, decision);
                statement.registerOutParameter(4, Types.VARCHAR);
                statement.execute();
                return statement.getString(4);
            }
        });
    }

    public List<Map<String, Object>> bulkSkillReport() {
        return jdbc.execute((ConnectionCallback<List<Map<String, Object>>>) connection -> {
            try (CallableStatement statement = connection.prepareCall("{call bulk_skill_report()}")) {
                boolean hasResult = statement.execute();
                while (hasResult) {
                    try (ResultSet rs = statement.getResultSet()) {
                        if (rs != null) {
                            ResultSetMetaData md = rs.getMetaData();
                            List<Map<String, Object>> rows = new ArrayList<>();
                            while (rs.next()) {
                                Map<String, Object> row = new LinkedHashMap<>();
                                for (int i = 1; i <= md.getColumnCount(); i++) {
                                    row.put(md.getColumnLabel(i), rs.getObject(i));
                                }
                                rows.add(row);
                            }
                            return rows;
                        }
                    }
                    hasResult = statement.getMoreResults();
                }
                return List.of();
            }
        });
    }

    public void throwIfError(String result) {
        if (result != null && result.startsWith("ERROR")) {
            throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.BAD_REQUEST, result);
        }
    }
}
