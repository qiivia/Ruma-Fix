const path = require("path");
const { spawn } = require("child_process");

const isWindows = process.platform === "win32";
const args = process.argv.slice(2);
const isBuild = args[0] === "build";

// Use standard webpack next build on Linux/Vercel; keep --turbopack + FAT32 readlink patch on Windows
const finalArgs = !isWindows && isBuild ? args.filter((a) => a !== "--turbopack") : args;

const env = {
  ...process.env,
  NEXT_TELEMETRY_DISABLED: process.env.NEXT_TELEMETRY_DISABLED || "1",
};

if (isWindows) {
  const patchPath = path.resolve(__dirname, "fat32-readlink-patch.cjs");
  const reqArg = patchPath.includes(" ")
    ? "./scripts/fat32-readlink-patch.cjs"
    : patchPath.replace(/\\/g, "/");
  const existing = process.env.NODE_OPTIONS ? `${process.env.NODE_OPTIONS} ` : "";
  env.NODE_OPTIONS = `${existing}--require ${reqArg}`.trim();
}

const nextBin = require.resolve("next/dist/bin/next");
const child = spawn(process.execPath, [nextBin, ...finalArgs], {
  stdio: "inherit",
  env,
});

child.on("exit", (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  process.exit(code ?? 0);
});
