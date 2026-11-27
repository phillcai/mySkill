const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { execFileSync } = require('child_process');

// CRC-32 (IEEE 802.3) lookup table
const CRC32_TABLE = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let j = 0; j < 8; j++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
  CRC32_TABLE[i] = c;
}

function crc32(buf) {
  let crc = 0xFFFFFFFF;
  for (let i = 0; i < buf.length; i++) crc = CRC32_TABLE[(crc ^ buf[i]) & 0xFF] ^ (crc >>> 8);
  return (crc ^ 0xFFFFFFFF) >>> 0;
}

/**
 * Decode a ZIP filename buffer based on the general-purpose bit flag.
 * Bit 11 (0x0800) = UTF-8; otherwise try GBK (Chinese Windows default).
 */
function decodeFileName(raw, gpFlag) {
  if (gpFlag & 0x0800) return raw.toString('utf-8');
  try {
    return new TextDecoder('gbk').decode(raw);
  } catch {
    return raw.toString('utf-8');
  }
}

function formatCommandError(error) {
  const details = [];

  if (error.stdout) {
    const stdout = error.stdout.toString('utf-8').trim();
    if (stdout) details.push(stdout);
  }

  if (error.stderr) {
    const stderr = error.stderr.toString('utf-8').trim();
    if (stderr) details.push(stderr);
  }

  return details.join('\n') || error.message;
}

function runCommand(command, args, options = {}) {
  execFileSync(command, args, { stdio: 'pipe', ...options });
}

function toPowerShellLiteral(value) {
  return `'${String(value).replace(/'/g, "''")}'`;
}

function getExtractPlan(platform = process.platform) {
  if (platform === 'win32') {
    return [
      {
        command: 'powershell',
        args: [
          '-NoLogo',
          '-NoProfile',
          '-NonInteractive',
          '-Command',
        ],
      },
    ];
  }

  if (platform === 'darwin') {
    return [
      { command: 'ditto', args: ['-x', '-k'] },
      { command: 'unzip', args: ['-q'] },
    ];
  }

  return [{ command: 'unzip', args: ['-q'] }];
}

function getCreateZipPlan(platform = process.platform) {
  if (platform === 'win32') {
    return [
      {
        command: 'powershell',
        args: [
          '-NoLogo',
          '-NoProfile',
          '-NonInteractive',
          '-Command',
        ],
      },
    ];
  }

  if (platform === 'darwin') {
    return [{ command: 'ditto', args: ['-c', '-k', '--norsrc', '--keepParent'] }];
  }

  return [{ command: 'zip', args: ['-qr'] }];
}

/**
 * Pure JS zip extractor — no external tools needed.
 * Supports STORED (method 0) and DEFLATED (method 8).
 */
function extractZipJS(archivePath, destDir) {
  const buf = fs.readFileSync(archivePath);

  // Find End of Central Directory (scan backwards)
  let eocd = -1;
  for (let i = buf.length - 22; i >= 0; i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd === -1) throw new Error('Invalid zip: EOCD not found');

  const totalEntries = buf.readUInt16LE(eocd + 10);
  let pos = buf.readUInt32LE(eocd + 16); // central directory offset

  for (let i = 0; i < totalEntries; i++) {
    if (buf.readUInt32LE(pos) !== 0x02014b50) {
      throw new Error(`Invalid central directory entry at offset ${pos}`);
    }

    const gpFlag = buf.readUInt16LE(pos + 8);
    const method = buf.readUInt16LE(pos + 10);
    const compSize = buf.readUInt32LE(pos + 20);
    const fnLen = buf.readUInt16LE(pos + 28);
    const extraLen = buf.readUInt16LE(pos + 30);
    const commentLen = buf.readUInt16LE(pos + 32);
    const localOffset = buf.readUInt32LE(pos + 42);

    let fileName = decodeFileName(buf.slice(pos + 46, pos + 46 + fnLen), gpFlag).replace(/\\/g, '/');
    pos += 46 + fnLen + extraLen + commentLen;

    const destPath = path.join(destDir, fileName);

    // Directory entry
    if (fileName.endsWith('/')) {
      fs.mkdirSync(destPath, { recursive: true });
      continue;
    }

    // Locate actual data via local file header
    const localFnLen = buf.readUInt16LE(localOffset + 26);
    const localExtraLen = buf.readUInt16LE(localOffset + 28);
    const dataOffset = localOffset + 30 + localFnLen + localExtraLen;
    const compData = buf.slice(dataOffset, dataOffset + compSize);

    let fileData;
    if (method === 0) {
      fileData = compData;
    } else if (method === 8) {
      fileData = zlib.inflateRawSync(compData);
    } else {
      throw new Error(`Unsupported compression method ${method} for ${fileName}`);
    }

    fs.mkdirSync(path.dirname(destPath), { recursive: true });
    fs.writeFileSync(destPath, fileData);
  }
}

/**
 * Pure JS zip creator — produces a valid ZIP with UTF-8 filenames (bit 11 set).
 * Eliminates cross-platform encoding issues from Compress-Archive.
 */
function createZipJS(sourceDir, outputPath) {
  const entries = [];
  const rootName = path.basename(sourceDir);

  function collect(dir, prefix) {
    for (const name of fs.readdirSync(dir).sort()) {
      const full = path.join(dir, name);
      const zipPath = prefix + name;
      if (fs.statSync(full).isDirectory()) {
        entries.push({ zipPath: zipPath + '/', isDir: true });
        collect(full, zipPath + '/');
      } else {
        entries.push({ zipPath, isDir: false, fullPath: full });
      }
    }
  }

  entries.push({ zipPath: rootName + '/', isDir: true });
  collect(sourceDir, rootName + '/');

  const now = new Date();
  const dosTime = ((now.getHours() & 0x1F) << 11) | ((now.getMinutes() & 0x3F) << 5) | ((now.getSeconds() >> 1) & 0x1F);
  const dosDate = (((now.getFullYear() - 1980) & 0x7F) << 9) | (((now.getMonth() + 1) & 0x0F) << 5) | (now.getDate() & 0x1F);

  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const entry of entries) {
    const fnBuf = Buffer.from(entry.zipPath, 'utf-8');
    let compData = Buffer.alloc(0);
    let method = 0;
    let crcVal = 0;
    let uncompSize = 0;
    let compSize = 0;

    if (!entry.isDir) {
      const raw = fs.readFileSync(entry.fullPath);
      uncompSize = raw.length;
      crcVal = crc32(raw);
      const deflated = zlib.deflateRawSync(raw, { level: 6 });
      if (deflated.length < raw.length) {
        compData = deflated;
        compSize = deflated.length;
        method = 8;
      } else {
        compData = raw;
        compSize = raw.length;
      }
    }

    // Local file header
    const lh = Buffer.alloc(30 + fnBuf.length);
    lh.writeUInt32LE(0x04034b50, 0);
    lh.writeUInt16LE(20, 4);
    lh.writeUInt16LE(0x0800, 6); // UTF-8 flag
    lh.writeUInt16LE(method, 8);
    lh.writeUInt16LE(dosTime, 10);
    lh.writeUInt16LE(dosDate, 12);
    lh.writeUInt32LE(crcVal, 14);
    lh.writeUInt32LE(compSize, 18);
    lh.writeUInt32LE(uncompSize, 22);
    lh.writeUInt16LE(fnBuf.length, 26);
    lh.writeUInt16LE(0, 28);
    fnBuf.copy(lh, 30);
    localParts.push(lh, compData);

    // Central directory header
    const ch = Buffer.alloc(46 + fnBuf.length);
    ch.writeUInt32LE(0x02014b50, 0);
    ch.writeUInt16LE(20, 4);
    ch.writeUInt16LE(20, 6);
    ch.writeUInt16LE(0x0800, 8); // UTF-8 flag
    ch.writeUInt16LE(method, 10);
    ch.writeUInt16LE(dosTime, 12);
    ch.writeUInt16LE(dosDate, 14);
    ch.writeUInt32LE(crcVal, 16);
    ch.writeUInt32LE(compSize, 20);
    ch.writeUInt32LE(uncompSize, 24);
    ch.writeUInt16LE(fnBuf.length, 28);
    ch.writeUInt16LE(0, 30);
    ch.writeUInt16LE(0, 32);
    ch.writeUInt16LE(0, 34);
    ch.writeUInt16LE(0, 36);
    ch.writeUInt32LE(entry.isDir ? 0x10 : 0, 38);
    ch.writeUInt32LE(offset, 42);
    fnBuf.copy(ch, 46);
    centralParts.push(ch);

    offset += lh.length + compData.length;
  }

  const centralDirOffset = offset;
  let centralDirSize = 0;
  for (const ch of centralParts) centralDirSize += ch.length;

  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(centralDirSize, 12);
  eocd.writeUInt32LE(centralDirOffset, 16);
  eocd.writeUInt16LE(0, 20);

  fs.writeFileSync(outputPath, Buffer.concat([...localParts, ...centralParts, eocd]));
}

function extractZip(archivePath, destDir, platform = process.platform) {
  const errors = [];
  const plan = getExtractPlan(platform);

  fs.mkdirSync(destDir, { recursive: true });

  // 1. Try platform-native tools first
  for (const step of plan) {
    try {
      if (step.command === 'powershell') {
        runCommand(step.command, [
          ...step.args,
          `$ErrorActionPreference = "Stop"; Expand-Archive -LiteralPath ${toPowerShellLiteral(archivePath)} -DestinationPath ${toPowerShellLiteral(destDir)} -Force`,
        ]);
      } else if (step.command === 'unzip') {
        runCommand(step.command, [...step.args, archivePath, '-d', destDir]);
      } else {
        runCommand(step.command, [...step.args, archivePath, destDir]);
      }
      return;
    } catch (error) {
      errors.push(`${step.command}: ${formatCommandError(error)}`);
    }
  }

  // 2. Fallback: pure JS extractor (no external dependencies)
  try {
    extractZipJS(archivePath, destDir);
    return;
  } catch (error) {
    errors.push(`js-fallback: ${error.message}`);
  }

  throw new Error(`解压失败\n${errors.join('\n')}`);
}

function createZipArchive(sourceDir, outputPath, platform = process.platform) {
  const errors = [];
  const plan = getCreateZipPlan(platform);

  if (fs.existsSync(outputPath)) {
    fs.unlinkSync(outputPath);
  }

  for (const step of plan) {
    try {
      if (step.command === 'powershell') {
        runCommand(step.command, [
          ...step.args,
          `$ErrorActionPreference = "Stop"; Compress-Archive -LiteralPath ${toPowerShellLiteral(sourceDir)} -DestinationPath ${toPowerShellLiteral(outputPath)} -Force`,
        ]);
      } else if (step.command === 'zip') {
        runCommand(step.command, [...step.args, outputPath, path.basename(sourceDir)], {
          cwd: path.dirname(sourceDir),
        });
      } else {
        runCommand(step.command, [...step.args, sourceDir, outputPath]);
      }
      return outputPath;
    } catch (error) {
      errors.push(`${step.command}: ${formatCommandError(error)}`);
    }
  }

  // Fallback: pure JS zip creator
  try {
    createZipJS(sourceDir, outputPath);
    return outputPath;
  } catch (error) {
    errors.push(`js-fallback: ${error.message}`);
  }

  throw new Error(`压缩失败\n${errors.join('\n')}`);
}

module.exports = {
  createZipArchive,
  createZipJS,
  extractZip,
  getCreateZipPlan,
  getExtractPlan,
};
