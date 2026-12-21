// La posición y el sprite son decoración fija; el estado viene siempre de PostgreSQL.
const DESK_LAYOUT = {
  'CEO': { x: 160, y: 120, sprite: null },
  'Jefe de Análisis': { x: 120, y: 300, sprite: '/assets/sprites/agents/analisis/analisis-down.png' },
  'Jefe Creativo': { x: 320, y: 300, sprite: '/assets/sprites/agents/creativo/creativo-down.png' },
  'Jefe de Desarrollo': { x: 520, y: 300, sprite: '/assets/sprites/agents/desarrollo/desarrollo-down.png' },
  'Jefe de Calidad': { x: 120, y: 460, sprite: '/assets/sprites/agents/calidad/calidad-down.png' },
  'Jefe de Entregas': { x: 320, y: 460, sprite: '/assets/sprites/agents/entregas/entregas-down.png' },
  'Jefe de Diseño 3D': { x: 520, y: 460, sprite: '/assets/sprites/agents/diseno-3d/diseno-3d-down.png' },
};

export function createOfficeService(repository) {
  async function getState() {
    const departments = await repository.listDepartments();
    const rows = await repository.listAgents();
    const subagentRows = await repository.listActiveSubagents();

    const rooms = [{ id: 'ceo-office', name: 'Despacho del CEO', type: 'office' }];
    const departmentRooms = {};
    for (let i = 0; i < departments.length; i += 1) {
      const department = departments[i];
      const room = { id: 'department-' + department.id, name: department.name, type: 'department' };
      rooms.push(room);
      departmentRooms[department.name] = room.id;
    }
    rooms.push({ id: 'meeting-room', name: 'Sala de reuniones', type: 'meeting' });

    const desks = [];
    const agents = [];
    for (let i = 0; i < rows.length; i += 1) {
      const row = rows[i];
      const layout = DESK_LAYOUT[row.name];
      let roomId = null;
      let position = null;
      let sprite = null;
      if (layout) {
        if (row.type === 'ceo') {
          roomId = 'ceo-office';
        } else {
          roomId = departmentRooms[row.department_name] || null;
        }
        position = { x: layout.x, y: layout.y };
        sprite = layout.sprite;
        desks.push({ id: 'desk-' + row.id, roomId, x: layout.x, y: layout.y, agentId: row.id });
      }
      agents.push({
        id: row.id,
        name: row.name,
        department: row.department_name,
        status: row.status,
        roomId,
        position,
        sprite,
      });
    }

    // Los subagentes activos no tienen puesto fijo: Phaser los coloca en el espacio de su departamento.
    const subagents = [];
    for (let i = 0; i < subagentRows.length; i += 1) {
      const row = subagentRows[i];
      subagents.push({
        id: row.id,
        name: row.name,
        department: row.department_name,
        status: row.status,
        roomId: departmentRooms[row.department_name] || null,
        position: null,
        sprite: null,
      });
    }

    return { rooms, desks, agents, subagents };
  }

  return { getState };
}
