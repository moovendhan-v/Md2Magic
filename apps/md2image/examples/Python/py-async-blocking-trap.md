---
app: md2image
version: 1
title: Never Call time.sleep or sync DB Inside async def
sizes: github, blog
theme: dark
accent: "#ec3c90"
background: gradient
font: bold
---

# Never Call time.sleep or sync DB Inside async **def**

@use title
@label Python

One blocking call freezes every coroutine on the loop

## Key takeaways

@use cards
@background plain

- :layers: Know difference: Sync def gets worker thread in FastAPI
- :gauge: Use await: Swap time.sleep -> asyncio.sleep
- :clock: Offload CPU: Send heavy math to ProcessPoolExecutor

## Quick reference

@use code

```text
async def route(): time.sleep(5)  <- FREEZES ALL REQUESTS!
def route():       time.sleep(5)  <- runs safely in threadpool
```

## Action checklist

@use checklist
@background plain

- [x] Know difference checked
- [ ] Use await checked
- [ ] Offload CPU checked

## Save this **Python** note

@use title
@background field

One blocking call freezes every coroutine on the loop

@button Bookmark for later

```caption
Keep async FastAPI endpoints genuinely async or drop `async` so FastAPI runs them in a threadpool.

One blocking call freezes every coroutine on the loop

#fastapiasyncblocking #timesleep
```
