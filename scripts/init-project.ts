import { readFile, writeFile } from "node:fs/promises";
import { renameProject } from "./rename-project.ts";

// Usage: yarn project:init my-shop 5441
const [name = "", port = "5440"] = process.argv.slice(2);

await renameProject(
  {
    read: (path) => readFile(path, "utf8"),
    write: (path, content) => writeFile(path, content),
  },
  name,
  Number(port),
);
console.log(`Project renamed to ${name}, with the database on port ${port}.`);
console.log('Now run "yarn install" to write the new name to yarn.lock.');
