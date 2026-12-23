const fs = require("fs");
const fsPromises = require("fs/promises");

function patchEisdir(err) {
  if (err && err.code === "EISDIR" && (err.syscall === "readlink" || String(err.message).includes("readlink"))) {
    const nextErr = new Error(String(err.message).replace("EISDIR", "EINVAL"));
    nextErr.code = "EINVAL";
    nextErr.errno = -4071;
    nextErr.syscall = "readlink";
    nextErr.path = err.path;
    return nextErr;
  }
  return err;
}

const origReadlinkSync = fs.readlinkSync.bind(fs);
fs.readlinkSync = function readlinkSyncPatched(...args) {
  try {
    return origReadlinkSync(...args);
  } catch (err) {
    throw patchEisdir(err);
  }
};

const origReadlink = fs.readlink.bind(fs);
fs.readlink = function readlinkPatched(...args) {
  const lastIdx = args.length - 1;
  const cb = args[lastIdx];
  if (typeof cb === "function") {
    args[lastIdx] = function patchedCallback(err, linkString) {
      if (err) return cb(patchEisdir(err));
      return cb(null, linkString);
    };
  }
  return origReadlink(...args);
};

const origPromisesReadlink = fsPromises.readlink.bind(fsPromises);
async function promisesReadlinkPatched(...args) {
  try {
    return await origPromisesReadlink(...args);
  } catch (err) {
    throw patchEisdir(err);
  }
}

fsPromises.readlink = promisesReadlinkPatched;
if (fs.promises && fs.promises !== fsPromises) {
  fs.promises.readlink = promisesReadlinkPatched;
}
