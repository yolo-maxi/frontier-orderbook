# Range Bar Edge Result

## Implementation

- `makeDepth` now chooses the smallest depth bucket width `tickSpacing * k` that gives roughly 8-14 buckets on the denser side.
- Depth buckets are aligned to the bucket grid with the bucket lower boundary as `PredictionLevel.tick`; each level also carries `upperTick`, `bucketTicks`, and upper/lower probabilities.
- `DepthBars` renders each visible bar as its actual bucket span instead of a fixed centered width.
- Range dragging snaps the LO edge down to the bucket lower boundary and the HI edge up to the bucket upper boundary. The minimum range guard is one full bucket.
- Order ticks still flow through the existing ticket path and remain aligned to `tickSpacing`; bucket ticks are multiples of `tickSpacing`.

## Non-regression Notes

- Axis freeze and `Recenter` still use the existing `frozen.current`, `frozenAxis`, and `setFrozenAxis(liveAxis)` flow; the axis fit now includes both bucket edges.
- Top-edge size drag still exits through the existing `d.part === "size"` branch before horizontal snap logic runs.
- Centering still comes from `computeDepthAxis` returning `{ pMin: mid - half, half }`; only the span inputs changed from bar centers to bar edges.

## Verification

- Build: `cd ui && CI=true npx vite build` passed.
- Publish: `~/clawd/scripts/repo-box-publish.sh static ui/dist frontier-pm` passed.
- Live DOM: verified on `https://frontier-pm.repo.box` after publishing with a headless Chromium drag of the range LO and HI edges.

```json
{
  "box": {
    "leftPct": 24.104,
    "rightPct": 42.376,
    "widthPct": 18.272,
    "loTick": -7560,
    "hiTick": -6960,
    "bucketTicks": 120
  },
  "leftMatchedBar": {
    "side": "bid",
    "leftPct": 24.104,
    "rightPct": 27.67,
    "tickLo": -7560,
    "tickHi": -7440,
    "deltaPct": 0
  },
  "rightMatchedBar": {
    "side": "bid",
    "leftPct": 38.635,
    "rightPct": 42.376,
    "tickLo": -7080,
    "tickHi": -6960,
    "deltaPct": 0
  },
  "ticksMod60": {
    "lo": 0,
    "hi": 0
  }
}
```
