namespace robot {
    // PCA9632 motor PWM chip, used on :MOVE Motor V1.0 and V1.3
    const KMM_PCA9632 = 0x62
    const KMM_MODE2 = 0x01
    const KMM_MODE2_VALUE = 0x0d // totem-pole outputs
    // V3.1 drives the motors through 2 WS2811 chips on P12 (no PCA9632)
    const KMM_WS2811_PIN = DigitalPin.P12

    // https://github.com/KitronikLtd/pxt-kitronik-move-motor
    class KitronikMoveMotorRobot extends robots.Robot {
        private v31 = false
        private readonly wsBuf = pins.createBuffer(6)

        constructor() {
            super(0x3a4b4d4f)
            this.leds = new drivers.WS2812bLEDStrip(DigitalPin.P8, 4)
            this.sonar = new drivers.SR04Sonar(DigitalPin.P14, DigitalPin.P13) // (echo, trig)
            this.lineDetectors = new drivers.AnalogPinLineDetectors(
                AnalogPin.P2, // left
                AnalogPin.P1, // right
                false // TODO: confirm polarity on hardware
            )
            this.arms = [
                new drivers.ServoArm(45, 135, AnalogPin.P15),
                new drivers.ServoArm(45, 135, AnalogPin.P16),
            ]
        }

        start() {
            // Same probe as Kitronik's extension: V1.x echoes MODE2 back, V3.1 has no chip.
            this.write([KMM_MODE2, KMM_MODE2_VALUE])
            pins.i2cWriteNumber(KMM_PCA9632, KMM_MODE2, NumberFormat.UInt8BE)
            this.v31 =
                pins.i2cReadNumber(KMM_PCA9632, NumberFormat.UInt8BE) !=
                KMM_MODE2_VALUE
            if (!this.v31) {
                this.write([0x08, 0xaa]) // LEDOUT: all channels PWM
                this.write([0x00, 0x00]) // MODE1: normal
            }
            // micro:bit V1 times the sonar echo differently (Kitronik uses 39 us/cm on V1)
            if (control.ramSize() < 100000)
                (this.sonar as drivers.SR04Sonar).usPerCm = 39
        }

        motorRun(left: number, right: number) {
            const l = Math.min(255, Math.round(Math.abs(left) * 2.55))
            const r = Math.min(255, Math.round(Math.abs(right) * 2.55))
            if (this.v31) {
                // per WS2811 (GRB): right fwd, right rev, right brake, left rev, left fwd, left brake
                const b = this.wsBuf
                b[0] = right > 0 ? r : 0
                b[1] = right < 0 ? r : 0
                b[2] = r ? 0 : 255
                b[3] = left < 0 ? l : 0
                b[4] = left > 0 ? l : 0
                b[5] = l ? 0 : 255
                ws2812b.sendBuffer(b, KMM_WS2811_PIN)
            } else {
                // 0xA2 = auto-increment from PWM0: right rev, right fwd, left fwd, left rev
                this.write([
                    0xa2,
                    right < 0 ? r : 0,
                    right > 0 ? r : 0,
                    left > 0 ? l : 0,
                    left < 0 ? l : 0,
                ])
            }
        }

        private write(bytes: number[]) {
            pins.i2cWriteBuffer(KMM_PCA9632, Buffer.fromArray(bytes))
        }
    }

    /**
     * :MOVE Motor from Kitronik (board V1.0, V1.3 and V3.1)
     */
    //% fixedInstance whenUsed block="kitronik move motor"
    export const kitronikMoveMotor = new RobotDriver(
        new KitronikMoveMotorRobot()
    )
}
