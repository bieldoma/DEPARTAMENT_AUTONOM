// Mapa estático de la oficina (960x640): despacho del CEO, 6 departamentos y sala de reuniones.
// Los ids de sala coinciden con los de GET /api/office/state (T003).
export const OFFICE_ROOMS = [
  { id: 'ceo-office', type: 'office', label: 'Despatx del CEO', x: 16, y: 16, width: 456, height: 200 },
  { id: 'meeting-room', type: 'meeting', label: 'Sala de reunions', x: 488, y: 16, width: 456, height: 200 },
  { id: 'department-1', type: 'department', label: 'Anàlisi', x: 16, y: 232, width: 298, height: 188 },
  { id: 'department-2', type: 'department', label: 'Creatiu', x: 331, y: 232, width: 298, height: 188 },
  { id: 'department-3', type: 'department', label: 'Desenvolupament', x: 646, y: 232, width: 298, height: 188 },
  { id: 'department-4', type: 'department', label: 'Qualitat', x: 16, y: 436, width: 298, height: 188 },
  { id: 'department-5', type: 'department', label: 'Lliuraments', x: 331, y: 436, width: 298, height: 188 },
  { id: 'department-6', type: 'department', label: 'Disseny 3D', x: 646, y: 436, width: 298, height: 188 },
];

// Un puesto por agente: CEO en su despacho y cada jefe en su departamento.
export const OFFICE_DESKS = [
  { id: 'desk-ceo', roomId: 'ceo-office', x: 244, y: 128 },
  { id: 'desk-department-1', roomId: 'department-1', x: 165, y: 344 },
  { id: 'desk-department-2', roomId: 'department-2', x: 480, y: 344 },
  { id: 'desk-department-3', roomId: 'department-3', x: 795, y: 344 },
  { id: 'desk-department-4', roomId: 'department-4', x: 165, y: 548 },
  { id: 'desk-department-5', roomId: 'department-5', x: 480, y: 548 },
  { id: 'desk-department-6', roomId: 'department-6', x: 795, y: 548 },
];

export const DESK_SIZE = { width: 84, height: 30 };
export const MONITOR_SIZE = { width: 30, height: 14 };
export const CHAIR_SIZE = { width: 26, height: 18 };

export const MEETING_FURNITURE = {
  table: { x: 716, y: 122, width: 240, height: 56 },
  chairs: [
    { x: 626, y: 78 },
    { x: 716, y: 78 },
    { x: 806, y: 78 },
    { x: 626, y: 166 },
    { x: 716, y: 166 },
    { x: 806, y: 166 },
  ],
};

// Silla de la sala de reuniones para el participante `index`; si hay más de 6 se reutilizan en bucle.
export function getMeetingSeatPosition(index) {
  const chairs = MEETING_FURNITURE.chairs;
  const chair = chairs[index % chairs.length];
  return { x: chair.x, y: chair.y + CHAIR_SIZE.height / 2 };
}
