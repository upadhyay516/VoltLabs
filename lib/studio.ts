export const modes = [
  "LED",
  "Distance",
  "Logic",
  "Robot",
  "Display",
  "Wi-Fi",
] as const;
export type Mode = (typeof modes)[number];
export type Item = {
  id: string;
  name: string;
  slug: string;
  price: number;
  stock: number;
  image_url: string | null;
  category: string;
  features: string[];
  description?: string;
};
type Guide = {
  mode: Mode;
  level: string;
  spec: string;
  principle: string;
  example: string;
  wiring: string;
};
const board: Guide = {
  mode: "LED",
  level: "Beginner",
  spec: "Solderless • Reusable",
  principle:
    "Contacts inside each connected strip join component leads. The centre channel keeps the two sides separate.",
  example: "Try a series LED circuit using separate rows for each junction.",
  wiring: "5 V → 330 Ω resistor → red LED anode. LED cathode → GND.",
};
const wifi: Guide = {
  mode: "Wi-Fi",
  level: "Intermediate",
  spec: "ESP32 • Wi-Fi",
  principle:
    "Firmware reads an input, then sends the value over Wi-Fi to a dashboard.",
  example: "Publish a message each time a push button is pressed.",
  wiring:
    "Example for a board with GPIO 4 exposed. Use INPUT_PULLUP and connect a button between GPIO 4 and GND.",
};
export const guides: Record<string, Guide> = {
  "breadboard-small": board,
  "breadboard-large": board,
  "esp32-wifi-only": wifi,
  "esp32-wifi+bluetooth": {
    ...wifi,
    spec: "ESP32 DevKit v1 • Wi-Fi + Bluetooth",
  },
  "arduino-uno": {
    mode: "LED",
    level: "Beginner",
    spec: "Arduino Uno • Digital output",
    principle:
      "An Arduino sketch can repeatedly switch a digital pin between HIGH and LOW. A series resistor limits the LED current.",
    example: "Blink an external LED with a programmable delay.",
    wiring: "Uno D9 → 330 Ω resistor → red LED anode. LED cathode → GND.",
  },
  "ultrasonic-sensor": {
    mode: "Distance",
    level: "Beginner",
    spec: "Ultrasonic • Pulse echo",
    principle:
      "The sensor sends out a sound pulse. Measuring the echo time gives the round-trip distance, so the one-way distance is half that value.",
    example: "Measure the clearance between a robot and a wall.",
    wiring:
      "HC-SR04 example with a 5 V Uno. VCC to 5 V, GND to GND, TRIG to D9 and ECHO to D10.",
  },
  "lcd-i2c-type": {
    mode: "Display",
    level: "Beginner",
    spec: "16 × 2 • I²C",
    principle:
      "An I²C adapter receives characters over the data and clock lines. The display controller places each character in a cell.",
    example: "Show a live sensor reading or a greeting.",
    wiring:
      "Example for a 5 V LCD backpack and Uno R3. SDA to A4, SCL to A5, VCC to 5 V and GND to GND.",
  },
  "line-follower-bot": {
    mode: "Robot",
    level: "Intermediate",
    spec: "Arduino • Feedback control",
    principle:
      "Reflectance sensors detect contrast along the track. Adjusting the two wheel speeds steers the robot back toward the line.",
    example: "Follow a dark track against a light surface.",
    wiring:
      "Functional diagram only. Sensor array → controller → motor driver → left and right motors.",
  },
};
export const contact = (message: string) =>
  "https://wa.me/919958765420?text=" + encodeURIComponent(message);
export const money = (n: number) => "₹" + n.toLocaleString("en-IN");
export const videos: Record<Mode, string> = {
  LED: "led",
  Distance: "range",
  Robot: "robot",
  Display: "lcd",
  "Wi-Fi": "radio",
  Logic: "logic",
};
