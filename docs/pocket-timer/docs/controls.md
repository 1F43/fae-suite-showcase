---
title: Controls reference
description: Available actions, duration limits, and default settings.
icon: TableViewIcon
---
[//]: # "Shows readers how to use controls with guidance on duration, pause, and reset."

## Duration

Use a whole number from **1 to 3,600 seconds**. The initial duration is 60 seconds.

| Action | Available when | Result |
| --- | --- | --- |
| Start | Ready or finished | Begins a new countdown |
| Pause | Running | Holds the time remaining |
| Resume | Paused | Continues the countdown |
| Reset | Any time | Restores the configured duration |

## Pause

A paused timer retains its remaining time. Use **Resume** to continue or **Reset** to start over.

## Reset

Reset stops the current run and restores the duration you last set. You can then enter a new duration.

> [!NOTE]
> At zero the countdown stops. Select **Start** to run the same duration again.

## Default settings

```json
{
  "duration": 60,
  "min": 1,
  "max": 3600
}
```

[Try the working timer](./using-the-timer.md#set-a-duration).
