"""assets/textures/terra.png 생성 스크립트.

외부 이미지를 쓰지 않고 값 잡음(value noise)을 겹쳐 등장방형(equirectangular)
512×256 행성 텍스처를 만든다. 경도 방향으로 끊김이 없도록 잡음을 원통 좌표에서
샘플링한다. 실행: python tools/make_terra_texture.py
"""
import numpy as np
from PIL import Image

W, H = 512, 256
rng = np.random.default_rng(20261213)
LAT = np.linspace(np.pi / 2, -np.pi / 2, H)[:, None]   # 위(북극) → 아래(남극)
LON = np.linspace(0, 2 * np.pi, W, endpoint=False)[None, :]
# 구 위의 3차원 좌표에서 잡음을 샘플링하면 경도 0/360° 경계와 극지방이 이어진다.
X = np.cos(LAT) * np.cos(LON)
Y = np.sin(LAT) * np.ones_like(LON)
Z = np.cos(LAT) * np.sin(LON)


def value_noise(freq, seed):
    g = np.random.default_rng(seed).random((freq + 2, freq + 2, freq + 2))
    p = [(c + 1) * 0.5 * freq for c in (X, Y, Z)]
    i = [np.floor(c).astype(int) for c in p]
    f = [c - np.floor(c) for c in p]
    f = [c * c * (3 - 2 * c) for c in f]          # smoothstep 보간
    out = 0
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                w = (f[0] if dx else 1 - f[0]) * (f[1] if dy else 1 - f[1]) * (f[2] if dz else 1 - f[2])
                out = out + w * g[i[0] + dx, i[1] + dy, i[2] + dz]
    return out


h = sum(value_noise(4 * 2 ** o, 11 + o) * 0.5 ** o for o in range(5))
h = (h - h.min()) / (h.max() - h.min())
sea = 0.52
img = np.zeros((H, W, 3))
deep, shallow = np.array([18, 52, 110]), np.array([40, 110, 170])
low, high = np.array([70, 125, 60]), np.array([150, 125, 85])
water = h < sea
t = np.clip(h / sea, 0, 1)[..., None]
img[:] = deep * (1 - t) + shallow * t
lt = np.clip((h - sea) / (1 - sea), 0, 1)[..., None]
land = low * (1 - lt) + high * lt
img = np.where(water[..., None], img, land)
ice = np.abs(LAT * np.ones_like(LON)) > np.radians(68) + (h - 0.5) * 0.4
img[ice] = [235, 240, 245]
Image.fromarray(img.astype(np.uint8)).save('assets/textures/terra.png', optimize=True)
print('saved assets/textures/terra.png', W, H)
