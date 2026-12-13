# assets

| 파일 | 용도 | 출처·라이선스 |
| --- | --- | --- |
| `textures/terra.png` | 루트 `index.html`의 지구형 행성 「테라」 표면 색 (512×256 등장방형) | 외부 이미지 없이 [`tools/make_terra_texture.py`](../tools/make_terra_texture.py)로 생성. 시드 20261213의 값 잡음 5옥타브를 구 위 3차원 좌표에서 샘플링해 경도 0°/360° 이음매가 없다. 저장소 작성자가 만든 파일이다. |

텍스처는 `src/main.js`에서 `UNPACK_FLIP_Y_WEBGL`로 위아래를 맞추고, 밉맵과 `LINEAR_MIPMAP_LINEAR` 축소 필터를 쓴다. 다시 만들 때는 저장소 루트에서 `python tools/make_terra_texture.py`를 실행한다(numpy, Pillow 필요).
