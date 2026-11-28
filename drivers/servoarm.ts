namespace robot.drivers {
    /**
     * Sets a servo angle (0-180) with the same pulse servoWritePin uses on the
     * micro:bit (500-2500 us). servoSetPulse is used because servoWritePin makes
     * the simulator draw servo parts, which resizes it and moves the board.
     */
    export function writeServoAngle(pin: AnalogPin, degrees: number) {
        const angle = Math.clamp(0, 180, Math.round(degrees))
        pins.servoSetPulse(pin, 500 + Math.idiv(angle * 2000, 180))
    }

    export class ServoArm implements Arm {
        pulseUs?: number
        constructor(
            public minAngle: number,
            public maxAngle: number,
            public readonly pin: AnalogPin
        ) { }
        start() {
            if (this.pulseUs) pins.servoSetPulse(this.pin, this.pulseUs)
        }
        open(aperture: number): void {
            const angle = Math.round(
                Math.map(aperture, 0, 100, this.minAngle, this.maxAngle)
            )
            writeServoAngle(this.pin, angle)
        }
        angle(degrees: number): void {
            writeServoAngle(this.pin, degrees)
        }
    }

    // fixed angle mappping to 3D printed arm
    // servo degree 0: close, 90: close
    export class FixedServoArm implements drivers.Arm {
        constructor(
            public minAngle: number,
            public maxAngle: number,
            public readonly pin: AnalogPin) { }
        start() { }
        open(aperture: number) {
            if (aperture > 50) {
                writeServoAngle(this.pin, this.minAngle)
            } else {
                writeServoAngle(this.pin, this.maxAngle)
            }
        }
    }

}
