from pathlib import Path
import numpy as np
from PIL import Image

ENTRADA = Path("logo.png")  # o Path("A (1).png")
SALIDA = Path("logo-ai-contenidos.png")

img = Image.open(ENTRADA).convert("RGBA")
arr = np.array(img, dtype=np.float32)

r, g, b, a = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2], arr[:, :, 3]

# Qué tan cerca está del blanco puro y qué tan poca saturación tiene
max_c = np.maximum(np.maximum(r, g), b)
min_c = np.minimum(np.minimum(r, g), b)
sat = max_c - min_c
white_score = (min_c - 215.0) / (255.0 - 215.0)
white_score = np.clip(white_score, 0.0, 1.0)

# Solo toca píxeles casi blancos y sin color (cuida azul, celeste y grises)
is_bg = (sat < 18.0) & (max_c > 215.0)
new_a = a.copy()
new_a[is_bg] = a[is_bg] * (1.0 - white_score[is_bg])

# Limpieza suave de halo blanco en bordes con alfa intermedio
semi = (new_a > 10.0) & (new_a < 250.0)
alpha = new_a[semi] / 255.0
for ch in (r, g, b):
    recovered = (ch[semi] - (1.0 - alpha) * 255.0) / np.maximum(alpha, 0.08)
    ch[semi] = np.clip(recovered, 0.0, 255.0)

# Umbral final para borrar restos invisibles o casi invisibles
new_a[new_a < 8.0] = 0.0

out = Image.fromarray(np.stack([r, g, b, new_a], axis=-1).astype(np.uint8), "RGBA")

# Recortar al ras con un pequeño margen
bbox = out.getbbox()
if bbox:
    pad = 12
    out = out.crop((
        max(0, bbox[0] - pad),
        max(0, bbox[1] - pad),
        min(out.width, bbox[2] + pad),
        min(out.height, bbox[3] + pad),
    ))

out.save(SALIDA)
print(f"Listo: {SALIDA} ({out.size[0]}x{out.size[1]})")