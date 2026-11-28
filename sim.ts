namespace robot.robots {
    export let sensorsUsed = Sensors.None

    let lastSimMsg = ""
    let lastSimTime = 0

    /**
     * Sends the robot state to the simulator. Called every few ms, so it only
     * sends when the state has changed, or every 50 ms (so sensor readings stay fresh) to keep the simulator
     * in touch; sending every call floods the page and makes it stutter.
     */
    //% shim=TD_NOOP
    export function sendSim() {
        const r = robot.RobotDriver.instance()
        const msg = <RobotSimStateMessage>{
            type: "state",
            id: r.id,
            deviceId: control.deviceSerialNumber(),
            motorSpeed: r.currentSpeed,
            motorTurnRatio: r.currentTurnRatio,
            motorLeft: r.currentThrottle[0],
            motorRight: r.currentThrottle[1],
            color: r.currentColor,
            assists: r.assists,
            sensors: sensorsUsed,
            arms: r.currentArmAngles
        }
        if (r.robot.productId) msg.productId = r.robot.productId
        const text = JSON.stringify(msg)
        const now = control.millis()
        if (text === lastSimMsg && now - lastSimTime < 50) return
        lastSimMsg = text
        lastSimTime = now
        control.simmessages.send("robot", Buffer.fromUTF8(text), false)
    }

    function handleRobotMessage(b: Buffer) {
        const s = b.toString()
        const msg = <RobotSimMessage>JSON.parse(s)
        if (msg && msg.type === "sensors") {
            const r = robot.RobotDriver.instance()
            const sensors = <RobotSensorsMessage>msg
            if (sensors.deviceId != control.deviceSerialNumber() ||
                sensors.id !== r.id) return

            const rob = r.robot
            if (Array.isArray(sensors.lineDetectors)) {
                const lines = rob.lineDetectors as drivers.SimLineDetectors
                const old = lines.current
                lines.current = sensors.lineDetectors
            }
            if (!isNaN(sensors.obstacleDistance)) {
                const sonar = rob.sonar as drivers.SimSonar
                sonar.current = sensors.obstacleDistance
            }
        }
    }

    /**
     * Register simulator line sensor and sonar
     */
    //% shim=TD_NOOP
    export function registerSim() {
        const r = robot.RobotDriver.instance()
        // replace pysical robot with simulator robot, before starting
        r.robot = new robots.SimRobot(r.robot)
        control.simmessages.onReceived("robot", handleRobotMessage)
    }
}
