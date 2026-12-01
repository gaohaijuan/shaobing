"""给新放进 assets/ 的 PNG / JPG 生成 Cocos Creator 3.8 的 .meta（sprite-frame 类型，新 uuid）。

为什么要自己生成：win-orca 上不开 Cocos 编辑器（打包用命令行），新图没有 .meta 时
命令行构建会临时生成一份随机 uuid，每次打包都不一样；入库一份固定的才稳定。
九宫不写在 meta 里：代码按 config/slices.ts 的 SLICED 设置。

用法：python3 tools/art/make_meta.py <图片> [<图片> ...]（已有 .meta 的跳过）
"""
import json
import struct
import sys
import uuid
from pathlib import Path


def size_of(p: Path):
    b = p.read_bytes()
    if b[:8] == b'\x89PNG\r\n\x1a\n':
        return struct.unpack('>II', b[16:24]), True
    i = 2
    while i < len(b):
        marker = b[i + 1]
        length = struct.unpack('>H', b[i + 2:i + 4])[0]
        if 0xC0 <= marker <= 0xCF and marker not in (0xC4, 0xC8, 0xCC):
            h, w = struct.unpack('>HH', b[i + 5:i + 9])
            return (w, h), False
        i += 2 + length
    raise ValueError(f'unknown image {p}')


def meta(p: Path) -> dict:
    (w, h), alpha = size_of(p)
    u = str(uuid.uuid4())
    name = p.stem
    hw, hh = w / 2, h / 2
    return {
        'ver': '1.0.27', 'importer': 'image', 'imported': True, 'uuid': u,
        'files': ['.json', p.suffix.lower()],
        'subMetas': {
            '6c48a': {
                'importer': 'texture', 'uuid': f'{u}@6c48a', 'displayName': name, 'id': '6c48a', 'name': 'texture',
                'userData': {'wrapModeS': 'clamp-to-edge', 'wrapModeT': 'clamp-to-edge', 'imageUuidOrDatabaseUri': u, 'isUuid': True,
                             'visible': False, 'minfilter': 'linear', 'magfilter': 'linear', 'mipfilter': 'none', 'anisotropy': 0},
                'ver': '1.0.22', 'imported': True, 'files': ['.json'], 'subMetas': {},
            },
            'f9941': {
                'importer': 'sprite-frame', 'uuid': f'{u}@f9941', 'displayName': name, 'id': 'f9941', 'name': 'spriteFrame',
                'userData': {
                    'trimType': 'none', 'borderLeft': 0, 'borderTop': 0, 'borderRight': 0, 'borderBottom': 0, 'trimThreshold': 1,
                    'rotated': False, 'offsetX': 0, 'offsetY': 0, 'trimX': 0, 'trimY': 0, 'width': w, 'height': h,
                    'rawWidth': w, 'rawHeight': h, 'packable': True, 'pixelsToUnit': 100, 'pivotX': 0.5, 'pivotY': 0.5, 'meshType': 0,
                    'vertices': {'rawPosition': [-hw, -hh, 0, hw, -hh, 0, -hw, hh, 0, hw, hh, 0], 'indexes': [0, 1, 2, 2, 1, 3],
                                 'uv': [0, h, w, h, 0, 0, w, 0], 'nuv': [0, 0, 1, 0, 0, 1, 1, 1], 'minPos': [-hw, -hh, 0], 'maxPos': [hw, hh, 0]},
                    'isUuid': True, 'imageUuidOrDatabaseUri': f'{u}@6c48a', 'atlasUuid': '',
                },
                'ver': '1.0.12', 'imported': True, 'files': ['.json'], 'subMetas': {},
            },
        },
        'userData': {'type': 'sprite-frame', 'fixAlphaTransparencyArtifacts': False, 'hasAlpha': alpha, 'redirect': f'{u}@6c48a'},
    }


if __name__ == '__main__':
    for arg in sys.argv[1:]:
        p = Path(arg)
        m = p.with_name(p.name + '.meta')
        if m.exists():
            print('skip', m)
            continue
        m.write_text(json.dumps(meta(p), indent=2, ensure_ascii=False) + '\n')
        print('wrote', m)
