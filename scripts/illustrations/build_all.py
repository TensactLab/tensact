#!/usr/bin/env python3
"""Regenerates every animated 'What we do' illustration: python3 scripts/illustrations/build_all.py"""
import subprocess, sys, pathlib
here = pathlib.Path(__file__).resolve().parent
for name in ("software", "crypto", "distributed", "ai", "infra", "emerging"):
    subprocess.run([sys.executable, str(here / f"{name}.py")], cwd=here, check=True)
