export function mapAgent(row) {
  return {
    id: row.id,
    name: row.name,
    departmentId: row.department_id,
    departmentName: row.department_name,
    type: row.type,
    specialty: row.specialty,
    responsibilities: row.responsibilities,
    status: row.status,
  };
}

export function mapDepartment(row) {
  return { id: row.id, name: row.name };
}
