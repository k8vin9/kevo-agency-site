#!/usr/bin/env python3
"""Decode base64 asset packs into binary files for GitHub Pages."""
import base64, json
from pathlib import Path

root = Path(__file__).resolve().parents[1]
src = root / "assets-src"
for pack in sorted(src.glob("*.json")):
    data = json.loads(pack.read_text())
    for rel, b64 in data.items():
        dest = root / rel
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_bytes(base64.b64decode(b64))
        print("wrote", rel, dest.stat().st_size)
