import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { exportRooms, handleRoom, importRooms } from "./rooms.server";

/**
 * Keeps courts in one private file so a restart does not end them. It holds answers and seat
 * tokens, so it must never sit in a folder the web server publishes.
 */
const file = resolve(process.env["COURT_DATA"] || ".court/rooms.json");
let last = "";

function load() {
  try {
    importRooms(readFileSync(file, "utf8"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT")
      console.error("Saved courts could not be read, so starting fresh.", error);
  }
}
function save() {
  const now = Date.now();
  const json = exportRooms(now);
  // The timestamp alone changes when nobody is playing.
  const content = json.replace(/"saved":\d+/, "");
  if (content === last) return;
  try {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(`${file}.tmp`, json, { mode: 0o600 });
    renameSync(`${file}.tmp`, file);
    last = content;
  } catch (error) {
    console.error("Courts could not be saved.", error);
  }
}
load();
const timer = setInterval(save, 2000);
timer.unref?.();
if (import.meta.hot)
  import.meta.hot.dispose(() => {
    clearInterval(timer);
    save();
  });

export { handleRoom };
