# Smash Karts (`com.tallteam.citychase`) — REA Analysis & V1 Extraction

## 1. Target Identification & Binary Hardening (Observed via REA CLI)

- **Package**: `com.tallteam.citychase` (`versionName=2.17.002`, `versionCode=2000166`), deep links `smashkarts://` and `https://smashkarts.io`.
- **Pulled Split APKs** (not committed due to GitHub size limits; kept locally in `target/`):
  - `base.apk`: `151,384,306` bytes (`1,285` ZIP entries, CRC-verified).
  - `split_config.arm64_v8a.apk`: `29,124,347` bytes (`23` ZIP entries, CRC-verified).
- **APK Signature (`node scripts/rea.mjs inspect-apk-signature target/base.apk --json`)**:
  - Verified APK Signature Scheme v2 (`sha512`) and v3 (`min_sdk: 24`, target SDK `36`), Google Play source stamp present, `self_consistent: true`.
- **Native Binary (`lib/arm64-v8a/libil2cpp.so`, `63,815,968` bytes)**:
  - `inspect-binary-hardening`: ELF64 ARM64 shared library (`nx: enabled`, `relro: enabled`, `stack_protector: enabled`, `fortify: enabled`, `aarch64_bti_pac: disabled`, `stripped: enabled`).
  - `inspect-elf-notes`: Android API `22`, NDK `r23b` (`7779620`), GNU build-id `268c411da891e07a546ecfed98c655e6042584da`.
  - `inspect-native-initializers`: `24` `.init_array` slots + `2` `.fini_array` relative-addend slots.

## 2. Custom `global-metadata.dat` Protection & Recovery

- `assets/bin/Data/Managed/Metadata/global-metadata.dat` (`11,629,704` bytes) replaces the standard Unity magic/header with custom rolling-byte XOR obfuscation and shuffled header fields.
- Located the runtime metadata loader/decryptor in `libil2cpp.so` via ARM64 `ADRP+ADD` cross-reference at VA `0x0180ed68` (file offset `0x180ad68`):
  - **Header (`0x000..0x158`, `344` bytes)**: `byte[i] ^ ((i + 0x71) & 0xFF)` (with offset/count fields reordered vs stock IL2CPP v29).
  - **String literals (`0x2aff0..0x0d3d10`)**: `byte[pos] ^ ((pos - 0x60) & 0xFF)`.
  - **IL2CPP symbol string table (`0x0d3d28..0x28f12c`)**: `byte[pos] ^ ((pos + 0x10) & 0xFF)`, yielding **`99,845` decoded symbols** (including `Vehicle`, `PlayerWeaponManager`, `PlayerPowerup`, `VehicleGun`, `VehicleBullet`, `CrateCollectableService`).
- Game item & content catalogs (`ItemDatas`, `ContentGroups`) inside `assets/bin/Data/data.unity3d` are gzip-compressed JSON (`1,605,727` bytes and `17,258` bytes decompressed).

## 3. Single-Map V1 Extraction (`The Sand Box`)

All 84 Unity Addressables bundles (`assets/aa/Android/*.bundle`) are standard unencrypted `UnityFS 2022.3` archives. For V1 single-player verification, only **The Sand Box** arena, player kart, Mystery Box pickups, and weapon mounts/projectiles were extracted into `target/smashkarts-v1/assets/`:

- **`scene.json`**: `109` rendered nodes, `11` `PlayerSpawnPoints`, `17` `CollectableBoost` Mystery Box spawn points, `3` `MeshCollider`s, `6` `BoxCollider`s, and `17` keyed gameplay assets (`kartBody`, `wheel`, `crate`, `gunRocket`, `rocket`, `minigun`, `gunGrenade`, `cannonball`, `mine`, `lobBomb`, `nukeGun`, `nukeBullet`, `snowballGun`, `snowball`, `sentryBody`, `sentryBarrel`, `gunSmall`).
- **Coordinate System Normalization**: `UnityPy` OBJ export mirrors `X -> -X` and reverses triangle winding (`c, b, a`); all world transforms in `scene.json` are conjugated with `F = diag(-1, 1, 1)` (`W_rh = F * W_unity * F`) and stored column-major for WebGL/Three.js.
- **Kart & Weapon Mounts (`KartIngame/Model`)**: Extracted exact local positions, Unity quaternions `(qx, -qy, -qz, qw)` under `F` conjugation, and scales for `body`, 4 wheels, and 7 weapon mounts (`AutoShootGun`, `TrippleRocketLauncher`, `Peashooter`, `GrenadeLauncher`, `NukeLauncher`, `LobMineShooter`, `SnowballLauncher`, `LobSentryShooter`).
- **HUD & Audio**: `11` weapon icons (`assets/icons/*.png`) and `8` decoded WAV clips (`assets/sfx/*.wav`: `bang`, `boost`, `explode`, `gatling`, `nuke`, `pickup`, `rocket`, `snowball`), totaling ~`9.3 MB` across `target/smashkarts-v1/assets/`.

## 4. V1 Scope (Deliberate First-Layer Prototype)

- Boots straight into **The Sand Box** with **no main menu/lobby**, **no multiplayer/networking**, and **no AI bots** (single local kart only).
- Lets you test kart physics, Mystery Box pickups, and firing all extracted Smash Karts weapons in one offline WebGL build.
