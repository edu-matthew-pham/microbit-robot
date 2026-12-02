# Robot blocks: what they do underneath

What each block in this fork actually does, for teachers and curious students. Written for the Kitronik :MOVE Motor (the Dance bots robot); other robots follow the same rules with their own pins. Source: [`blocks.ts`](blocks.ts), [`robotdriver.ts`](robotdriver.ts), [`robots/kitronikmovemotor.ts`](robots/kitronikmovemotor.ts).

The [Dance blocks](https://github.com/edu-matthew-pham/robot-dance/blob/main/REFERENCE.md) are built from these.

## How the motors are driven

The block doesn't set the motors directly. It sets a **target**, and a background loop (about every 5 ms) moves the motors towards it:

- **Speed smoothing on** (the default): speed eases up to the target. Speeding up is gentle, so from standstill the robot takes roughly half a second to reach full speed; slowing down is much quicker. Turning changes quickly either way.
- **Speed smoothing off** (`robot set speed smoothing false`, which the Dance blocks do): the motors jump straight to the target.
- **Drift** (`robot set motor drift`) is added on top: half taken from the left wheel, half added to the right, to correct a robot that pulls to one side.
- Drift is −25…25. Speed percent becomes motor power: `% × 2.55`, out of 255.

So a turn timed with Robot blocks (smoothing on) can come out slightly different with Dance blocks (smoothing off).

## Motors

| Block | What it does |
|---|---|
| `robot motor tank L % R % (for ms)` | Sets left and right wheel speed, −100 to 100. Converted to a speed (the faster wheel) and a turn ratio, then driven as above |
| `robot motor steer turn at speed % (for ms)` | Turn ratio −200…200: 0 straight; ±100 one wheel stopped; ±200 wheels opposite (spin on the spot) |
| `robot motor stop` | Target speed 0 |
| `… for ms` (＋) | Just **waits** that long. The motors **keep going** afterwards until another motor block or `robot motor stop` |

## Arms (servos)

| Block | What it does | :MOVE Motor |
|---|---|---|
| `robot arm 0/1 angle A°` | Sends the servo straight to angle A (0–180, whole degrees). Nothing hidden | Arm 0 = pin P15 (left), arm 1 = P16 (right) |
| `robot arm 0/1 open %` | Maps 0–100% onto 0–180° | — |

90 is the middle. Which way 0 and 180 point depends on how the servo is fitted. On the Dance bots build the two servos face opposite ways, so the same angle moves the arms in opposite directions.

## Lights

| Block | What it does | :MOVE Motor |
|---|---|---|
| `robot set color` | Sets the target colour for the robot's LEDs; the colour fades there over a few loop steps | 4 ZIP LEDs on P8, all the same colour |

At start the robot turns its lights blue.

## Sensors

| Block | What it does | :MOVE Motor |
|---|---|---|
| `robot obstacle distance (cm)` | Ultrasonic distance, smoothed | Echo P14, trigger P13 |
| `robot detect line` / `robot on line …` | Line sensors under the robot | Left P2, right P1 (polarity not yet checked on hardware) |

## Configuration

| Block | What it does |
|---|---|
| `robot set assist` | Turns on/off: **speed smoothing** (easing, above), **line following** (slows down when a line was just lost), **sensor and motor display** (shows them on the micro:bit's LEDs). All on by default |
| `robot set motor drift` | See above |
| `robot set radio group` | Radio group for robot messages |

## Starting

`robot kitronik move motor start` picks the robot. It detects the board version (V1.x uses a PWM chip; V3.1 uses WS2811 chips on P12) and starts the background loop the first time any robot block runs.

## In robotsim

The background loop also sends the robot's state (motor speeds, arm angles, colour) to the simulator; the "Robot data" panel shows these real values.
