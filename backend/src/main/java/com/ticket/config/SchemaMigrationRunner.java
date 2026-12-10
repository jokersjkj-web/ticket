package com.ticket.config;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.DatabaseMetaData;
import java.sql.ResultSet;

@Slf4j
@Component
@RequiredArgsConstructor
public class SchemaMigrationRunner implements ApplicationRunner {

    private final DataSource dataSource;
    private final JdbcTemplate jdbcTemplate;

    @Override
    public void run(ApplicationArguments args) throws Exception {
        if (!this.hasColumn("invoice_record", "unit")) {
            log.info("Adding missing column invoice_record.unit");
            jdbcTemplate.execute("ALTER TABLE invoice_record ADD COLUMN unit VARCHAR(32) NOT NULL DEFAULT '个'");
        }
    }

    private boolean hasColumn(String tableName, String columnName) throws Exception {
        try (Connection conn = dataSource.getConnection()) {
            DatabaseMetaData meta = conn.getMetaData();
            String catalog = conn.getCatalog();
            if (this.columnExists(meta, catalog, tableName, columnName)) {
                return true;
            }
            return this.columnExists(meta, catalog, tableName.toUpperCase(), columnName.toUpperCase());
        }
    }

    private boolean columnExists(DatabaseMetaData meta, String catalog, String table, String column) throws Exception {
        try (ResultSet rs = meta.getColumns(catalog, null, table, column)) {
            return rs.next();
        }
    }
}
