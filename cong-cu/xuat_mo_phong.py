"""Xuất một cảnh mô phỏng của fusetrack ra JSON cho phần đầu trang.

Chạy: python -X utf8 cong-cu/xuat_mo_phong.py <thư mục repo fusetrack>
Số tổng hợp lấy từ results/sweep.csv của repo đó (30 cảnh), không tính lại ở đây.
"""
import csv, json, sys
from collections import defaultdict
from pathlib import Path
import numpy as np

repo = Path(sys.argv[1])
sys.dont_write_bytecode = True
sys.path.insert(0, str(repo / "src"))
from fusetrack.run import follow
from fusetrack.sensors import Camera, Lidar
from fusetrack.simulate import scene
from fusetrack.tracker import Settings

FIRST, STEP = 50, 2  # bỏ 5 giây đầu như khi tính điểm
rows = list(csv.DictReader(open(repo / "results/sweep.csv", encoding="utf-8")))
yaws = sorted({float(r["yaw"]) for r in rows})
mean = defaultdict(list)
for r in rows:
    mean[r["mode"], float(r["yaw"])].append(float(r["rmse"]))
summary = {m: [round(float(np.mean(mean[m, y])), 3) for y in yaws] for m in ("lidar", "fusion", "self_calibrated")}

# Cảnh minh họa: sai số gần trung bình 30 cảnh nhất ở mọi góc, để không chọn cảnh xấu hoặc đẹp bất thường.
fusion = {(int(r["seed"]), float(r["yaw"])): float(r["rmse"]) for r in rows if r["mode"] == "fusion"}
seeds = sorted({s for s, _ in fusion})
def off(s): return sum(abs(fusion[s, y] - summary["fusion"][i]) for i, y in enumerate(yaws))
def cars(s): return np.mean([len(f.truth) for f in scene(s, Camera())[FIRST:]])
seed = min((s for s in seeds if cars(s) >= 5), key=off)

r1 = lambda v: round(float(v), 2)
camera, truth, tracks = Camera(), None, {"fusion": [], "self_calibrated": []}
for yaw in yaws:
    frames = scene(seed, camera.turned(np.deg2rad(yaw)))
    truth = [[[k, r1(p[0]), r1(p[1])] for k, p in f.truth.items()] for f in frames[FIRST::STEP]]
    for mode in tracks:
        out = [[[t.id, r1(t.state.mean[0]), r1(t.state.mean[1])] for t in ts] for ts, _ in follow(frames, mode, Lidar(), camera, Settings())]
        tracks[mode].append(out[FIRST::STEP])
data = {"seed": seed, "scenes": len(seeds), "dt": 0.1 * STEP, "yaws": yaws, "rmse": summary, "truth": truth, "tracks": tracks}
out = Path(__file__).parent.parent / "du-lieu/mo-phong.js"
out.write_text("window.MO_PHONG=" + json.dumps(data, separators=(",", ":")) + ";\n", encoding="utf-8")
print(seed, off(seed), len(truth), out.stat().st_size, summary)
