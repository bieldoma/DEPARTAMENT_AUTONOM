// Mapa isométrico de la oficina (mundo lógico 1280x960): sala de reuniones en el centro,
// 6 departamentos en hexágono a su alrededor y despacho del CEO anexo arriba.
// x,y = centro de la sala en pantalla; width,height = área útil para colocar agentes.
// Los ids de sala coinciden con los de GET /api/office/state; jefeKey es el sprite del jefe
// del departamento (su sprite de reposo lo usan los subagentes mientras no tengan sprites propios).
export const OFFICE_ROOMS = [
  // y = 190 (+40 respecto a la spec) para que la imagen de roomHeight 380 no se recorte arriba.
  { id: 'ceo-office', type: 'office', label: 'Despatx del CEO', x: 640, y: 190, width: 320, height: 260 },
  { id: 'meeting-room', type: 'meeting', label: 'Sala de reunions', x: 640, y: 480, width: 320, height: 260 },
  { id: 'department-1', type: 'department', label: 'Anàlisi', jefeKey: 'jefe-analisis', x: 360, y: 210, width: 320, height: 260 },
  { id: 'department-2', type: 'department', label: 'Creatiu', jefeKey: 'jefe-creativo', x: 920, y: 210, width: 320, height: 260 },
  { id: 'department-3', type: 'department', label: 'Desenvolupament', jefeKey: 'jefe-desarrollo', x: 1090, y: 480, width: 320, height: 260 },
  { id: 'department-4', type: 'department', label: 'Qualitat', jefeKey: 'jefe-calidad', x: 920, y: 750, width: 320, height: 260 },
  { id: 'department-5', type: 'department', label: 'Lliuraments', jefeKey: 'jefe-entregas', x: 360, y: 750, width: 320, height: 260 },
  { id: 'department-6', type: 'department', label: 'Disseny 3D', jefeKey: 'jefe-diseno-3d', x: 190, y: 480, width: 320, height: 260 },
];

// Un puesto por agente: CEO en su despacho (sin silla) y cada jefe en su departamento (con silla).
export const OFFICE_DESKS = [
  { id: 'desk-ceo', roomId: 'ceo-office', x: 640, y: 192, hasChair: false },
  { id: 'desk-department-1', roomId: 'department-1', x: 360, y: 212, hasChair: true },
  { id: 'desk-department-2', roomId: 'department-2', x: 920, y: 212, hasChair: true },
  { id: 'desk-department-3', roomId: 'department-3', x: 1090, y: 482, hasChair: true },
  { id: 'desk-department-4', roomId: 'department-4', x: 920, y: 752, hasChair: true },
  { id: 'desk-department-5', roomId: 'department-5', x: 360, y: 752, hasChair: true },
  { id: 'desk-department-6', roomId: 'department-6', x: 190, y: 482, hasChair: true },
];

export const DESK_SIZE = { width: 84, height: 30 };
export const MONITOR_SIZE = { width: 30, height: 14 };
export const CHAIR_SIZE = { width: 26, height: 18 };
// Posición de trabajo delante de la mesa: silla del departamento o CEO en silla de ruedas.
export const DESK_SEAT_OFFSET_Y = DESK_SIZE.height / 2 + 16 + CHAIR_SIZE.height / 2;

export function getDeskSeatPosition(desk) {
  if (!desk) {
    return null;
  }
  return { x: desk.x, y: desk.y + DESK_SEAT_OFFSET_Y };
}

const MEETING_CENTER = { x: 640, y: 480 };
const MEETING_CHAIR_COUNT = 8;
const MEETING_CHAIR_RADIUS_X = 118;
const MEETING_CHAIR_RADIUS_Y = 62;

function buildMeetingChairs() {
  const chairs = [];
  for (let i = 0; i < MEETING_CHAIR_COUNT; i += 1) {
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / MEETING_CHAIR_COUNT;
    chairs.push({
      x: Math.round(MEETING_CENTER.x + Math.cos(angle) * MEETING_CHAIR_RADIUS_X),
      y: Math.round(MEETING_CENTER.y + Math.sin(angle) * MEETING_CHAIR_RADIUS_Y),
    });
  }
  return chairs;
}

// Mesa redonda tipo barbacoa en el centro y 8 sillas en círculo; x,y de cada silla = base del agente.
export const MEETING_FURNITURE = {
  table: { x: MEETING_CENTER.x, y: MEETING_CENTER.y, width: 140, height: 76 },
  chairs: buildMeetingChairs(),
};

// Silla de la sala de reuniones para el participante `index`; si hay más de 8 se reutilizan en bucle.
export function getMeetingSeatPosition(index) {
  const chairs = MEETING_FURNITURE.chairs;
  const chair = chairs[index % chairs.length];
  return { x: chair.x, y: chair.y };
}
