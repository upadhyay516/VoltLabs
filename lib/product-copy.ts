// Supplement sparse catalog descriptions without overwriting future staff edits.
const uses: Record<string, string> = {
  "breadboard small":
    "Prototype a compact circuit without soldering. Try an LED, a switch or a small sensor before moving to a permanent board.",
  "breadboard large":
    "Lay out a circuit with several components and rearrange jumper wires as you test each stage.",
  "ultrasonic sensor":
    "Measure distance using reflected sound pulses. Use the sensor in a parking indicator or an obstacle detection project.",
  "esp32 devkit v1 wifi+bluetooth":
    "Connect a sensor to a wireless project using Wi-Fi or Bluetooth. Try sending readings to a phone or a local dashboard.",
  "esp32 wifi only":
    "Use Wi-Fi to send sensor readings to a dashboard or control a connected electronics project.",
  "arduino uno":
    "Learn to read sensors and control LEDs, buzzers and other outputs with an Arduino Uno development board.",
  "lcd i2c type":
    "Display sensor readings, status messages and menus on a 16 × 2 LCD using an I2C connection.",
  "obstacle avoidance robot":
    "Explore how a robot uses sensor readings to detect obstacles and change direction.",
  "line follower bot":
    "Explore how an Arduino robot uses sensor feedback to steer along a marked path.",
  "ultrasonic parking sensor":
    "See how a parking aid measures distance and signals when an obstacle gets closer.",
  "smart automated light":
    "Explore how changes in the surrounding environment can switch a light automatically.",
  "rfid door lock":
    "Demonstrate how a reader checks an RFID card before activating a door lock.",
  "password locking system":
    "Demonstrate how an electronic lock checks a password before granting access.",
  "automated smart home system":
    "Explore how Bluetooth commands can control devices in a model home.",
  "air quality monitor":
    "Learn how a sensor turns changes in air quality into readings you can observe.",
  "continuity tester":
    "Check whether a wire or circuit has an unbroken electrical path.",
  "led chaser":
    "Follow a repeating sequence of LEDs to see how an electronic timing circuit works.",
  "rain alarm":
    "Explore how water on a sensor triggers an alert in a simple rain detection circuit.",
  "water level indicator":
    "See how a change in water level can trigger an indicator in a tank monitoring project.",
  "clap switch":
    "Explore how a circuit detects a clap and uses the sound to switch an output on or off.",
  "fire detection system":
    "Demonstrate how a flame sensor triggers an alert and displays a warning on an LCD.",
  "gas leakage detector":
    "Demonstrate how an MQ-2 sensor reading can trigger a buzzer and an LCD warning.",
  "touch doorbell":
    "See how a touch input activates a sound and lights an LED in a doorbell circuit.",
};
export function productCopy(product: {
  name: string;
  description?: string | null;
  category: string;
}) {
  const copy = product.description?.trim();
  if (copy && copy.length >= 60) return copy;
  const use = uses[product.name.trim().toLowerCase()];
  if (copy && use) return copy.replace(/[.!?]?$/, ".") + " " + use;
  return (
    use ||
    copy ||
    (product.category === "accessory"
      ? `Shop the ${product.name} for your electronics project.`
      : `Explore the ${product.name}, a hand-assembled and tested electronics project from VoltLab Builds.`)
  );
}
