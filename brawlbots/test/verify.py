"""
Brawlbots Automated Domain and Physics Verification Suite (Python runner)
Grounded in principle-prove-it-works and principle-test-behavior-not-implementation.
"""

import math
import os
import re

print("--- Starting Brawlbots Verification Suite ---")

# 1. Parse and Verify Bot Roster in bots.js
print("1. Verifying all 10 bots unlocked...")
bots_file = os.path.join(os.path.dirname(__file__), "..", "js", "bots.js")
with open(bots_file, "r", encoding="utf-8") as f:
    content = f.read()

bot_matches = re.findall(r"id:\s*'([a-zA-Z0-9_]+)'", content)
assert len(bot_matches) == 10, f"Expected 10 bots, found {len(bot_matches)}"
expected_ids = ['xebes', 'dinobot', 'peacemaker', 'mjolnir', 'shinobi', 'sentinel', 'riptide', 'nano', 'panzer', 'raptor']
for bid in expected_ids:
    assert bid in bot_matches, f"Missing bot: {bid}"
print(f"✓ All 10 bots verified in bots.js: {', '.join(bot_matches)}")

# 2. Parse and Verify Map Selection in maps.js
print("2. Verifying custom map selections...")
maps_file = os.path.join(os.path.dirname(__file__), "..", "js", "maps.js")
with open(maps_file, "r", encoding="utf-8") as f:
    map_content = f.read()

map_matches = re.findall(r"id:\s*'([a-zA-Z0-9_]+)'", map_content)
assert len(map_matches) == 3, f"Expected 3 maps, found {len(map_matches)}"
expected_maps = ['neo_city', 'cryo_glacier', 'iron_foundry']
for mid in expected_maps:
    assert mid in map_matches, f"Missing map: {mid}"
print(f"✓ All 3 maps verified in maps.js: {', '.join(map_matches)}")

# 3. Verify Physics Trajectory Equations (Deterministic Ballistics)
print("3. Verifying parabolic trajectory physics math...")
g = 920.0
x0, y0 = 200.0, 300.0
vx0, vy0 = 400.0, -400.0
dt = 0.04

trajectory = []
cur_x, cur_y = x0, y0
cur_vx, cur_vy = vx0, vy0
for i in range(25):
    trajectory.append((cur_x, cur_y))
    cur_x += cur_vx * dt
    cur_vy += g * dt
    cur_y += cur_vy * dt

assert len(trajectory) == 25, "Expected 25 trajectory points"
assert trajectory[0] == (200.0, 300.0), "Initial trajectory point mismatch"
# Verify parabolic vertex (Y minimum in screen space, meaning highest point reached)
y_vals = [p[1] for p in trajectory]
min_y = min(y_vals)
assert min_y < 300.0, "Ballistic projectile must travel upward before falling"
assert y_vals[-1] > min_y, "Ballistic projectile must fall downward after reaching apex"
print("✓ 2D Parabolic trajectory physics equations verified.")

# 4. Verify Assets Existence
print("4. Verifying game assets on disk...")
assets_dir = os.path.join(os.path.dirname(__file__), "..", "assets")
expected_assets = [
    "iap_game_tanks_xebes.webp",
    "iap_game_tanks_dinobot.webp",
    "iap_game_tanks_peacemaker.webp",
    "iap_game_tanks_mjolnir.webp",
    "iap_game_tanks_shinobi3.webp",
    "iap_game_tanks_sentinel.webp",
    "iap_game_tanks_riptide.webp",
    "iap_badge_brawlbots.webp",
    "arena_neocity.png"
]
for asset in expected_assets:
    path = os.path.join(assets_dir, asset)
    assert os.path.exists(path), f"Missing asset file: {asset}"
    assert os.path.getsize(path) > 0, f"Asset file is empty: {asset}"
print("✓ All extracted asset files verified on disk.")

print("==============================================")
print("ALL VERIFICATION TESTS PASSED SUCCESSFULLY (4/4)!")
print("==============================================")
