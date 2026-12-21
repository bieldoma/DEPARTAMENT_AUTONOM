"""Genera los mockups de estilos finales de salas a partir de los PNG reales del repo.

Herramientas temporales: Python 3 + Pillow + NumPy (ya instaladas, sin tocar package.json).
No modifica src/, tests/ ni el backend; solo escribe public/assets/rooms-final/.
"""

import json
import os
import re

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROOMS_DIR = os.path.join(ROOT, 'public', 'assets', 'rooms')
AGENTS_DIR = os.path.join(ROOT, 'public', 'assets', 'sprites', 'agents')
OUT_DIR = os.path.join(ROOT, 'public', 'assets', 'rooms-final')

TOLERANCE = 36
ELEMENTS = ['suelo', 'pared', 'ventana', 'luz', 'mesa', 'silla', 'ordenador', 'puerta', 'detalle']
SHARED = ['luz', 'mesa', 'ordenador', 'silla', 'ventana']

# (carpeta, id de juego, etiqueta, color de acento, slug de agente, id de sala)
ROOMS = [
    ('ceo', 'ceo-office', 'Despatx del CEO', None, 'ceo', 'ceo-office'),
    ('sala-reuniones', 'meeting-room', 'Sala de reunions', None, None, 'meeting-room'),
    ('departamento-analisis', 'department-1', 'Anàlisi', (91, 143, 249), 'analisis', 'department-1'),
    ('departamento-creativo', 'department-2', 'Creatiu', (179, 127, 235), 'creativo', 'department-2'),
    ('departamento-desarrollo', 'department-3', 'Desenvolupament', (82, 196, 26), 'desarrollo', 'department-3'),
    ('departamento-calidad', 'department-4', 'Qualitat', (250, 173, 20), 'calidad', 'department-4'),
    ('departamento-entregas', 'department-5', 'Lliuraments', (19, 194, 194), 'entregas', 'department-5'),
    ('departamento-diseno-3d', 'department-6', 'Disseny 3D', (255, 133, 192), 'diseno-3d', 'department-6'),
]

OFFICE_ROOMS = [
    ('ceo-office', 'Despatx del CEO', 16, 16, 456, 200, (142, 162, 214)),
    ('meeting-room', 'Sala de reunions', 488, 16, 456, 200, (157, 138, 201)),
    ('department-1', 'Anàlisi', 16, 232, 298, 188, (91, 143, 249)),
    ('department-2', 'Creatiu', 331, 232, 298, 188, (179, 127, 235)),
    ('department-3', 'Desenvolupament', 646, 232, 298, 188, (82, 196, 26)),
    ('department-4', 'Qualitat', 16, 436, 298, 188, (250, 173, 20)),
    ('department-5', 'Lliuraments', 331, 436, 298, 188, (19, 194, 194)),
    ('department-6', 'Disseny 3D', 646, 436, 298, 188, (255, 133, 192)),
]

OFFICE_DESKS = [
    ('ceo-office', 244, 128, 'ceo'),
    ('department-1', 165, 344, 'analisis'),
    ('department-2', 480, 344, 'creativo'),
    ('department-3', 795, 344, 'desarrollo'),
    ('department-4', 165, 548, 'calidad'),
    ('department-5', 480, 548, 'entregas'),
    ('department-6', 795, 548, 'diseno-3d'),
]


def font(size):
    return ImageFont.load_default(size=size)


def choose_variant(folder, element):
    """Elige v1 si existe; si no, la variante disponible más baja."""
    pattern = re.compile(r'^' + re.escape(element) + r'-v(\d+)\.png$')
    versions = []
    for name in os.listdir(os.path.join(ROOMS_DIR, folder)):
        match = pattern.match(name)
        if match:
            versions.append(int(match.group(1)))
    if not versions:
        return None
    versions.sort()
    chosen = 1 if 1 in versions else versions[0]
    return chosen, '/assets/rooms/' + folder + '/' + element + '-v' + str(chosen) + '.png'


def keyed_image(path, tint_color=None, amount=0.10):
    """Chroma-key del magenta (tolerancia 36) y recorte a la caja no transparente."""
    image = Image.open(path).convert('RGBA')
    pixels = np.asarray(image).copy()
    rgb = pixels[:, :, :3].astype(np.int16)
    corners = np.concatenate([
        rgb[:24, :24].reshape(-1, 3), rgb[:24, -24:].reshape(-1, 3),
        rgb[-24:, :24].reshape(-1, 3), rgb[-24:, -24:].reshape(-1, 3),
    ])
    background = np.median(corners, axis=0)
    magenta_like = (rgb[:, :, 0] > rgb[:, :, 1] + 10) & (rgb[:, :, 2] > rgb[:, :, 1] + 2)
    near_background = np.all(np.abs(rgb - background) <= TOLERANCE, axis=2)
    pixels[:, :, 3] = np.where(magenta_like & near_background, 0, pixels[:, :, 3]).astype(np.uint8)
    if tint_color is not None:
        mix = pixels[:, :, :3].astype(np.float32) * (1 - amount)
        mix += np.asarray(tint_color, dtype=np.float32) * amount
        pixels[:, :, :3] = np.clip(mix, 0, 255).astype(np.uint8)
    result = Image.fromarray(pixels, 'RGBA')
    box = result.getbbox()
    if box is None:
        return Image.new('RGBA', (1, 1), (0, 0, 0, 0))
    return result.crop(box)


def fit(image, size):
    return image.resize(size, Image.Resampling.LANCZOS)


def paste_asset(canvas, asset, box):
    if asset is None:
        return
    canvas.paste(fit(asset, (box[2], box[3])), (box[0], box[1]), fit(asset, (box[2], box[3])))


def load_room_assets(folder, accent):
    assets = {}
    for element in ELEMENTS:
        # Los elementos compartidos de los departamentos salen de las PNG del CEO, no de las suyas.
        source_folder = 'ceo' if (accent is not None and element in SHARED) else folder
        choice = choose_variant(source_folder, element)
        if choice is None:
            assets[element] = (None, None)
            continue
        version, path = choice
        full = os.path.join(ROOT, 'public', path.lstrip('/'))
        color = accent if accent is not None and element in SHARED else None
        assets[element] = (version, path, keyed_image(full, color))
    return assets


def draw_label(draw, text, x, y, size):
    fnt = font(size)
    bbox = draw.textbbox((x, y), text, font=fnt)
    draw.rectangle((x - 6, y - 3, bbox[2] + 6, bbox[3] + 4), fill=(12, 16, 26, 205))
    draw.text((x, y), text, fill=(242, 245, 255, 255), font=fnt)


def room_mockup(folder, label, accent, slug, assets, agent_cache):
    width, height = 1024, 640
    canvas = Image.new('RGBA', (width, height), (27, 31, 42, 255))
    floor_path = assets['suelo'][1]
    if floor_path:
        floor = Image.open(os.path.join(ROOT, 'public', floor_path.lstrip('/'))).convert('RGBA')
        canvas.paste(fit(floor, (width, height)))
    wall_path = assets['pared'][1]
    if wall_path:
        wall = Image.open(os.path.join(ROOT, 'public', wall_path.lstrip('/'))).convert('RGBA')
        canvas.paste(fit(wall, (width, 232)), (0, 0))
    draw = ImageDraw.Draw(canvas, 'RGBA')
    draw.rectangle((0, 228, width, 234), fill=(0, 0, 0, 120))
    paste_asset(canvas, assets['ventana'][2], (740, 34, 930, 168))
    paste_asset(canvas, assets['puerta'][2], (48, 42, 190, 214))
    paste_asset(canvas, assets['luz'][2], (430, 20, 590, 104))
    paste_asset(canvas, assets['detalle'][2], (30, 474, 158, 610))
    paste_asset(canvas, assets['silla'][2], (452, 330, 552, 448))
    if slug and slug in agent_cache:
        agent = fit(agent_cache[slug], (84, 150))
        canvas.paste(agent, (470, 280), agent)
    paste_asset(canvas, assets['mesa'][2], (392, 384, 660, 504))
    paste_asset(canvas, assets['ordenador'][2], (500, 356, 606, 428))
    draw = ImageDraw.Draw(canvas, 'RGBA')
    draw_label(draw, label, 16, 14, 24)
    return canvas.convert('RGB')


def office_final(agent_cache, mockups):
    scale = 2
    width, height = 960 * scale, 640 * scale
    canvas = Image.new('RGB', (width, height), (16, 20, 30))
    draw = ImageDraw.Draw(canvas, 'RGBA')
    for room_id, label, x, y, w, h, color in OFFICE_ROOMS:
        box = (x * scale, y * scale, (x + w) * scale, (y + h) * scale)
        mock = mockups.get(room_id)
        if mock is not None:
            canvas.paste(fit(mock.convert('RGBA'), (box[2] - box[0], box[3] - box[1])).convert('RGB'), (box[0], box[1]))
        draw.rectangle(box, outline=color + (255,), width=4)
        draw_label(draw, label, box[0] + 10, box[1] + 8, 22)
    draw = ImageDraw.Draw(canvas, 'RGBA')
    for room_id, x, y, slug in OFFICE_DESKS:
        draw.rounded_rectangle((x * scale - 72, y * scale - 14, x * scale + 72, y * scale + 14),
                               radius=6, fill=(138, 107, 74, 230), outline=(74, 53, 36, 255), width=3)
        if slug in agent_cache:
            agent = fit(agent_cache[slug], (100, 150))
            canvas.paste(agent, (x * scale - 50, y * scale - 150), agent)
    # Mesa y sillas de la sala de reuniones (layout original).
    table = (716 * scale, 122 * scale, 956 * scale, 178 * scale)
    draw.rounded_rectangle(table, radius=8, fill=(138, 107, 74, 235), outline=(74, 53, 36, 255), width=3)
    for cx, cy in [(626, 78), (716, 78), (806, 78), (626, 166), (716, 166), (806, 166)]:
        draw.ellipse((cx * scale - 18, cy * scale - 14, cx * scale + 18, cy * scale + 14),
                     fill=(74, 85, 104, 240))
    return canvas


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    agent_cache = {}
    for slug in ['ceo', 'analisis', 'creativo', 'desarrollo', 'calidad', 'entregas', 'diseno-3d']:
        path = os.path.join(AGENTS_DIR, slug, slug + '-down.png')
        if os.path.exists(path) and slug != 'ceo':
            agent_cache[slug] = keyed_image(path)
    selection = {
        'version': 1,
        'notes': [
            'Primera pasada: se prefirió v1; donde v1 no estaba presente en disco se usó la variante más baja disponible.',
            'CEO: sus v1 de suelo, pared, mesa, ordenador, silla y ventana no están en disco; se usaron suelo-v9, pared-v4, mesa-v2, ordenador-v2, silla-v5 y ventana-v3 como base compartida.',
            'Luz, mesa, ordenador, silla y ventana usan la base del CEO con un tinte de acento del 10% en los seis departamentos.',
            'CEO y sala de reuniones sin tinte. El CEO no tiene sprite propio: solo aparece su puesto.',
            'Chroma-key magenta con tolerancia 36 por canal, igual que AgentSprite.js; recorte a caja opaca.',
            'Los mockups son una propuesta visual, no una integración en Phaser.',
        ],
        'rooms': {},
    }
    mockups = {}
    for folder, room_id, label, accent, slug, game_id in ROOMS:
        assets = load_room_assets(folder, accent)
        mockups[game_id] = room_mockup(folder, label, accent, slug, assets, agent_cache)
        target = os.path.join(OUT_DIR, folder + '-estilo.png')
        mockups[game_id].save(target)
        room_entry = {'folder': folder, 'label': label, 'selected': {}, 'shared': {}, 'notes': []}
        for element in ELEMENTS:
            info = assets[element]
            if info[0] is None:
                room_entry['notes'].append(element + ': sin archivo disponible')
                continue
            value = {'variant': 'v' + str(info[0]), 'path': info[1]}
            if element in SHARED:
                if accent is None:
                    value['base'] = '/assets/rooms/ceo/' + element + '-v1.png'
                    value['touch'] = 'sin tinte; usa su propia variante de sala'
                else:
                    value['base'] = value['path']
                    value['touch'] = 'misma PNG del CEO con tinte de acento 10% RGB ' + str(accent)
                room_entry['shared'][element] = value
                value = None
            if value is not None:
                room_entry['selected'][element] = value
        if accent is None and folder != 'ceo':
            room_entry['notes'].append('Sin acento de departamento; comparte base del CEO sin tinte.')
        selection['rooms'][room_id] = room_entry
        print(folder, '->', os.path.basename(target), mockups[game_id].size)

    final = office_final(agent_cache, mockups)
    final_path = os.path.join(OUT_DIR, 'oficina-final.png')
    final.save(final_path)
    print('oficina-final.png', final.size)

    with open(os.path.join(OUT_DIR, 'seleccion.json'), 'w', encoding='utf-8') as handle:
        json.dump(selection, handle, ensure_ascii=False, indent=2)
        handle.write('\n')
    print('seleccion.json', len(selection['rooms']), 'salas')


if __name__ == '__main__':
    main()
