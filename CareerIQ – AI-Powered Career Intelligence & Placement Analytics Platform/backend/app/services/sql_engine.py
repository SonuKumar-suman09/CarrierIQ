from __future__ import annotations

import sqlite3
from typing import Any

DEFAULT_SQL_PROBLEMS = [
    {
        "id": 1,
        "title": "High Earners in Computer Science Department",
        "difficulty": "Easy",
        "description": "Write an SQL query to select full_name and salary from employees where department is 'Computer Science' and salary > 75000.",
        "sample_schema": {
            "employees": [
                {"id": 1, "full_name": "Sonu Kumar", "department": "Computer Science", "salary": 95000},
                {"id": 2, "full_name": "Suman", "department": "Artificial Intelligence", "salary": 85000},
                {"id": 3, "full_name": "Ram Kumar", "department": "Computer Science", "salary": 72000},
                {"id": 4, "full_name": "Priya Sharma", "department": "Computer Science", "salary": 88000},
            ]
        },
        "initial_query": "SELECT full_name, salary FROM employees WHERE department = 'Computer Science' AND salary > 75000;",
        "solution_query": "SELECT full_name, salary FROM employees WHERE department = 'Computer Science' AND salary > 75000;",
        "explanation": "Filters rows by matching department string and comparing numeric salary threshold.",
        "company_tags": ["TCS", "Infosys", "Accenture"],
    },
    {
        "id": 2,
        "title": "Department Average Salary Breakdown (GROUP BY)",
        "difficulty": "Medium",
        "description": "Write a query to calculate the average salary per department for departments with more than 1 employee.",
        "sample_schema": {
            "employees": [
                {"id": 1, "full_name": "Sonu Kumar", "department": "Computer Science", "salary": 95000},
                {"id": 2, "full_name": "Suman", "department": "Artificial Intelligence", "salary": 85000},
                {"id": 3, "full_name": "Ram Kumar", "department": "Computer Science", "salary": 72000},
                {"id": 4, "full_name": "Priya Sharma", "department": "Computer Science", "salary": 88000},
            ]
        },
        "initial_query": "SELECT department, AVG(salary) AS avg_salary FROM employees GROUP BY department HAVING COUNT(*) > 1;",
        "solution_query": "SELECT department, AVG(salary) AS avg_salary FROM employees GROUP BY department HAVING COUNT(*) > 1;",
        "explanation": "Uses GROUP BY with HAVING clause to aggregate data over groups.",
        "company_tags": ["Amazon", "Microsoft", "Google"],
    },
    {
        "id": 3,
        "title": "Employee Project Assignment Joins (INNER JOIN)",
        "difficulty": "Medium",
        "description": "Join employees and projects tables to list candidate names alongside their assigned project titles.",
        "sample_schema": {
            "employees": [
                {"id": 1, "full_name": "Sonu Kumar", "department": "Computer Science"},
                {"id": 2, "full_name": "Suman", "department": "Artificial Intelligence"},
            ],
            "projects": [
                {"id": 101, "employee_id": 1, "project_title": "AI Resume ATS Engine"},
                {"id": 102, "employee_id": 2, "project_title": "Placement Predictor Sandbox"},
            ]
        },
        "initial_query": "SELECT e.full_name, p.project_title FROM employees e JOIN projects p ON e.id = p.employee_id;",
        "solution_query": "SELECT e.full_name, p.project_title FROM employees e JOIN projects p ON e.id = p.employee_id;",
        "explanation": "Executes an INNER JOIN on employee_id primary/foreign key relation.",
        "company_tags": ["Microsoft", "Oracle", "Wipro"],
    }
]


def execute_sandboxed_sql(user_query: str, sample_schema: dict[str, list[dict[str, Any]]]) -> dict[str, Any]:
    """Safely executes SQL query against an in-memory SQLite sandbox database."""
    conn = sqlite3.connect(":memory:")
    cursor = conn.cursor()

    try:
        # 1. Setup tables & seed sample records
        for table_name, rows in sample_schema.items():
            if not rows:
                continue
            cols = list(rows[0].keys())
            create_cols = ", ".join([f"{col} TEXT" if isinstance(rows[0][col], str) else f"{col} REAL" for col in cols])
            cursor.execute(f"CREATE TABLE {table_name} ({create_cols});")

            placeholders = ", ".join(["?"] * len(cols))
            for row in rows:
                cursor.execute(f"INSERT INTO {table_name} VALUES ({placeholders});", list(row.values()))

        # 2. Execute user query safely
        cursor.execute(user_query)
        columns = [desc[0] for desc in cursor.description] if cursor.description else []
        results = [dict(zip(columns, row)) for row in cursor.fetchall()]

        return {
            "success": True,
            "columns": columns,
            "results": results,
            "row_count": len(results),
            "error": None,
        }

    except Exception as err:
        return {
            "success": False,
            "columns": [],
            "results": [],
            "row_count": 0,
            "error": str(err),
        }
    finally:
        conn.close()
