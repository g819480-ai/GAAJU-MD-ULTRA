const _fs = require("fs");
const _path = require("path");
const _stopFlag = _path.join(__dirname, "data", ".bot-stopped");

if (_fs.existsSync(_stopFlag)) {
  process.exit(0);
}

const originalConsoleMethods = {
  log: console.log,
  info: console.info,
  warn: console.warn,
  error: console.error,
  debug: console.debug,
  trace: console.trace,
  dir: console.dir,
  dirxml: console.dirxml,
  table: console.table
};

globalThis.originalConsoleMethods = originalConsoleMethods;

const _keepRef = {
  time: console.time,
  timeEnd: console.timeEnd,
  timeLog: console.timeLog,
  group: console.group,
  groupEnd: console.groupEnd,
  groupCollapsed: console.groupCollapsed,
  clear: console.clear,
  count: console.count,
  countReset: console.countReset,
  assert: console.assert,
  profile: console.profile,
  profileEnd: console.profileEnd,
  timeStamp: console.timeStamp,
  context: console.context
};

const _noisyTokens = [
  "closing session",
  "sessionentry",
  "registrationid",
  "currentratchet",
  "indexinfo",
  "pendingprekey",
  "ephemeralkeypair",
  "lastremoteephemeralkey",
  "rootkey",
  "basekey",
  "signalkey",
  "signalprotocol",
  "_chains",
  "chains",
  "chainkey",
  "ratchet",
  "cipher",
  "decrypt",
  "encrypt",
  "prekey",
  "signedkey",
  "identitykey",
  "sessionstate",
  "keystore",
  "senderkey",
  "groupcipher",
  "signalgroup",
  "signalstore",
  "signalrepository",
  "signalprotocolstore",
  "sessioncipher",
  "sessionbuilder",
  "senderkeystore",
  "senderkeydistribution",
  "keyexchange",
  "<buffer",
  "05 ",
  "0x",
  "pubkey",
  "privkey",
  "connection.update",
  "creds.update",
  "presence.update",
  "chat.update",
  "message.receipt.update",
  "message.update",
  "failed to decrypt",
  "received error",
  "sessionerror",
  "bad mac",
  "stream errored",
  "[asm-debug]",
  "interactive send:",
  "native_flow",
  "tag: 'biz'",
  "app state resync",
  "syncing critical app state",
  "[dotenv]"
];

const _importantTokens = [
  "command",
  "┌",
  "│",
  "└",
  "╔",
  "║",
  "╚",
  "✅",
  "❌",
  "👥",
  "👤",
  "📊",
  "🔧",
  "🐺",
  "🚀",
  "⚠️",
  "📱",
  "🗑️",
  "📤",
  "👑",
  "🎯",
  "🛡️",
  "🎵",
  "🎬",
  "📘",
  "📷",
  "💾",
  "🔒",
  "🔍",
  "💬"
];

const shouldShowLog = args => {
  if (args.length === 0) {
    return true;
  }

  const firstArg = args[0];
  let lowerMsg;

  if (typeof firstArg === "string") {
    lowerMsg = firstArg.toLowerCase();
  } else if (firstArg && typeof firstArg === "object") {
    try {
      lowerMsg = JSON.stringify(firstArg).toLowerCase();
    } catch {
      return true;
    }
  } else {
    return true;
  }

  for (let i = 0; i < _importantTokens.length; i++) {
    if (lowerMsg.includes(_importantTokens[i])) {
      return true;
    }
  }

  for (let i = 0; i < _noisyTokens.length; i++) {
    if (lowerMsg.includes(_noisyTokens[i])) {
      return false;
    }
  }

  return true;
};

for (const method of Object.keys(originalConsoleMethods)) {
  if (typeof console[method] === "function") {
    console[method] = function (...args) {
      if (shouldShowLog(args)) {
        originalConsoleMethods[method].apply(console, args);
      }
    };
  }
}

// Process-level filtering
function setupProcessFilter() {
  const originalStdoutWrite = process.stdout.write;
  const originalStderrWrite = process.stderr.write;

  const _stdoutNoisy = [
    "closing session",
    "sessionentry",
    "registrationid",
    "currentratchet",
    "indexinfo",
    "pendingprekey",
    "_chains",
    "ephemeralkeypair",
    "lastremoteephemeralkey",
    "rootkey",
    "basekey",
    "signalprotocol",
    "ratchet",
    "chainkey",
    "senderkey",
    "groupcipher",
    "sessioncipher",
    "sessionbuilder",
    "interactive send",
    "native_flow",
    "tag: 'biz'",
    "app state resync",
    "syncing critical app state",
    "[dotenv"
  ];

  const filterOutput = chunk => {
    if (typeof chunk !== "string" && !Buffer.isBuffer(chunk)) {
      return true;
    }

    const lowerChunk = (
      typeof chunk === "string"
        ? chunk
        : chunk.toString()
    ).toLowerCase();

    if (lowerChunk.length < 5) {
      return true;
    }

    for (let i = 0; i < _stdoutNoisy.length; i++) {
      if (lowerChunk.includes(_stdoutNoisy[i])) {
        return false;
      }
    }

    return true;
  };

  process.stdout.write = function (chunk, encoding, callback) {
    if (filterOutput(chunk)) {
      return originalStdoutWrite.call(
        this,
        chunk,
        encoding,
        callback
      );
    }

    if (callback) {
      callback();
    }

    return true;
  };

  process.stderr.write = function (chunk, encoding, callback) {
    if (filterOutput(chunk)) {
      return originalStderrWrite.call(
        this,
        chunk,
        encoding,
        callback
      );
    }

    if (callback) {
      callback();
    }

    return true;
  };
}

// Set environment variables
process.env.DEBUG = "";
process.env.NODE_ENV = "production";
process.env.BAILEYS_LOG_LEVEL = "fatal";
process.env.PINO_LOG_LEVEL = "fatal";
process.env.BAILEYS_DISABLE_LOG = "true";
process.env.DISABLE_BAILEYS_LOG = "true";
process.env.PINO_DISABLE = "true";

// Import modules
const {
  fileURLToPath
} = require("url");

const {
  dirname,
  join
} = require("path");

const fs = require("fs");
const path = require("path");
const dotenv = require("dotenv");
const chalk = require("chalk");
const readline = require("readline");

const {
  exec,
  execSync
} = require("child_process");

const axios = require("axios");

const {
  normalizeMessageContent,
  downloadContentFromMessage,
  downloadMediaMessage,
  jidNormalizedUser,
  generateWAMessageFromContent,
  proto
} = require("wolfsocket");

const NodeCache = require("node-cache");

const {
  isSudoNumber,
  isSudoJid,
  getSudoMode,
  addSudoJid,
  mapLidToPhone,
  isSudoByLid,
  getPhoneFromLid,
  getSudoList,
  hasUnmappedSudos
} = require("./lib/sudo-store.js");

const db = require("./lib/database.js");

const {
  setConfigBotId
} = require("./lib/database.js");

const {
  useSQLiteAuthState,
  getSessionStats
} = require("./lib/authState.js");

const {
  getBotName: _getBotName,
  clearBotNameCache
} = require("./lib/botname.js");

const isGaajuAITrigger = () => false;
const handleGaajuAI = async () => false;
const isGaajuAIEnabled = () => false;
const isButtonModeEnabled = () => false;
const isChannelModeEnabled = () => false;
const getChannelInfo = () => ({});

const _activeCommandMap = new Map();

const setActiveCommand = (
  chatId,
  command,
  args,
  sender
) => {
  if (chatId) {
    _activeCommandMap.set(chatId, {
      command: command || "",
      args: args || [],
      sender: sender || "",
      ts: Date.now()
    });
  }
};

const clearActiveCommand = chatId => {
  if (chatId) {
    _activeCommandMap.delete(chatId);
  }
};

const getActiveCommand = chatId => {
  if (!chatId) {
    return null;
  }

  const entry = _activeCommandMap.get(chatId);

  if (!entry) {
    return null;
  }

  if (Date.now() - entry.ts > 60000) {
    _activeCommandMap.delete(chatId);
    return null;
  }

  return entry;
};

const buildCommandButtons = () => [];

const {
  migrateSudoToSupabase,
  initSudo,
  setBotId
} = require("./lib/sudo-store.js");

const {
  migrateWarningsToSupabase
} = require("./lib/warnings-store.js");

const {
  detectPlatform
} = require("./lib/platformDetect.js");

const {
  applyFont: _applyFont
} = require("./lib/fontTransformer.js");

const msgRetryCounterCache = new NodeCache({
  stdTTL: 600
});

globalThis.msgRetryCounterCache_ref = msgRetryCounterCache;

let currentSock = null;

const lidPhoneCache = new Map();
const phoneLidCache = new Map();

function cacheLidPhone(lidNum, phoneNum) {
  if (!lidNum || !phoneNum || lidNum === phoneNum) {
    return;
  }

  lidPhoneCache.set(lidNum, phoneNum);
  phoneLidCache.set(phoneNum, lidNum);

  _capMap(lidPhoneCache, MAX_LID_CACHE);
  _capMap(phoneLidCache, MAX_LID_CACHE);

  mapLidToPhone(lidNum, phoneNum);
}

function resolvePhoneFromLid(jid) {
  if (!jid) {
    return null;
  }

  const lidNum = jid
    .split("@")[0]
    .split(":")[0];

  const cached = lidPhoneCache.get(lidNum);

  if (cached) {
    return cached;
  }

  const stored = getPhoneFromLid(lidNum);

  if (stored) {
    lidPhoneCache.set(lidNum, stored);
    return stored;
  }

  if (!currentSock) {
    return null;
  }

  try {
    if (currentSock.signalRepository?.lidMapping?.getPNForLID) {
      const pn =
        currentSock.signalRepository.lidMapping.getPNForLID(jid);

      if (pn) {
        const num = String(pn)
          .split("@")[0]
          .replace(/[^0-9]/g, "");

        if (num.length >= 7 && num !== lidNum) {
          cacheLidPhone(lidNum, num);
          return num;
        }
      }
    }
  } catch {}

  try {
    const fullLid =
      jid.includes("@")
        ? jid
        : `${jid}@lid`;

    if (currentSock.signalRepository?.lidMapping?.getPNForLID) {
      const formats = [
        fullLid,
        `${lidNum}:0@lid`,
        `${lidNum}@lid`
      ];

      for (const fmt of formats) {
        try {
          const pn =
            currentSock.signalRepository.lidMapping.getPNForLID(fmt);

          if (pn) {
            const num = String(pn)
              .split("@")[0]
              .replace(/[^0-9]/g, "");

            if (
              num.length >= 7 &&
              num <= 15 &&
              num !== lidNum
            ) {
              cacheLidPhone(lidNum, num);
              return num;
            }
          }
        } catch {}
      }
    }
  } catch {}

  return null;
}

async function resolvePhoneFromGroup(
  senderJid,
  chatId,
  sock
) {
  return resolveSenderFromGroup(
    senderJid,
    chatId,
    sock
  );
}

function getDisplayNumber(senderJid) {
  if (!senderJid) {
    return "unknown";
  }

  const raw = senderJid
    .split("@")[0]
    .split(":")[0];

  const full = senderJid.split("@")[0];

  if (senderJid.includes("@lid")) {
    let phone =
      lidPhoneCache.get(raw) ||
      lidPhoneCache.get(full) ||
      getPhoneFromLid(raw) ||
      getPhoneFromLid(full) ||
      resolvePhoneFromLid(senderJid);

    if (!phone) {
      const isOwnerLid =
        OWNER_LID &&
        (
          senderJid === OWNER_LID ||
          raw === OWNER_LID
            .split("@")[0]
            ?.split(":")[0]
        );

      if (
        isOwnerLid &&
        currentSock?.user?.id &&
        !currentSock.user.id.includes("@lid")
      ) {
        phone =
          currentSock.user.id
            .split("@")[0]
            ?.split(":")[0];

        if (phone) {
          cacheLidPhone(raw, phone);
        }
      }

      if (
        !phone &&
        isOwnerLid &&
        currentSock?.user?.lid
      ) {
        const lidPhone =
          currentSock.user.lid
            .split("@")[0]
            ?.split(":")[0];

        if (
          lidPhone &&
          lidPhone !== raw &&
          lidPhone.length >= 7
        ) {
          phone = lidPhone;
          cacheLidPhone(raw, phone);
        }
      }
    }

    if (phone) {
      return `+${phone}`;
    }

    return `LID:${raw.substring(0, 8)}...`;
  }

  return `+${raw}`;
}

function getPresenceType(chatId) {
  if (!chatId) {
    return null;
  }

  const isGroup = chatId.endsWith("@g.us");

  if (isGroup) {
    if (
      global.AUTOTYPING_GROUP_ENABLED ||
      process.env.AUTO_TYPING_GROUP === "on"
    ) {
      return "composing";
    }

    if (
      global.AUTORECORDING_GROUP_ENABLED ||
      process.env.AUTO_RECORDING_GROUP === "on"
    ) {
      return "recording";
    }
  } else {
    if (
      global.AUTOTYPING_DM_ENABLED ||
      process.env.AUTO_TYPING_DM === "on"
    ) {
      return "composing";
    }

    if (
      global.AUTORECORDING_DM_ENABLED ||
      process.env.AUTO_RECORDING_DM === "on"
    ) {
      return "recording";
    }
  }

  if (
    global.AUTOTYPING_ENABLED ||
    process.env.AUTO_TYPING === "on"
  ) {
    return "composing";
  }

  if (
    global.AUTORECORDING_ENABLED ||
    process.env.AUTO_RECORDING === "on"
  ) {
    return "recording";
  }

  return null;
}

function resolvePresenceJid(jid) {
  if (!jid) {
    return jid;
  }

  if (jid.endsWith("@lid")) {
    const r = resolvePhoneFromLid(jid);

    if (r) {
      return `${r}@s.whatsapp.net`;
    }
  }

  if (
    jid.includes(":") &&
    !jid.endsWith("@g.us")
  ) {
    return (
      jid.split(":")[0] +
      "@s.whatsapp.net"
    );
  }

  return jid;
}

const groupMetadataCache = new Map();

globalThis.groupMetadataCache = groupMetadataCache;
globalThis.lidPhoneCache = lidPhoneCache;
globalThis.phoneLidCache = phoneLidCache;
globalThis.viewOnceCache_ref = null;
globalThis.msgRetryCounterCache_ref = null;

const GROUP_CACHE_TTL = 600000;
const MAX_LID_CACHE = 500;
const MAX_GROUP_META_CACHE = 50;
const MAX_GROUP_DIAG = 200;

const groupDiagDone = new Set();
const _pendingGroupFetches = new Map();

function _capMap(map, max) {
  if (map.size <= max) {
    return;
  }

  const excess =
    map.size - Math.floor(max * 0.6);

  let i = 0;

  for (const k of map.keys()) {
    if (i++ >= excess) {
      break;
    }

    map.delete(k);
  }
}

function _capSet(set, max) {
  if (set.size <= max) {
    return;
  }

  const arr = [...set];

  set.clear();

  for (
    let i = arr.length - Math.floor(max * 0.6);
    i < arr.length;
    i++
  ) {
    set.add(arr[i]);
  }
}

async function getCachedGroupMetadata(
  chatId,
  sock
) {
  const cached =
    groupMetadataCache.get(chatId);

  if (
    cached &&
    Date.now() - cached.ts < GROUP_CACHE_TTL
  ) {
    return cached.data;
  }

  const pending =
    _pendingGroupFetches.get(chatId);

  if (pending) {
    return pending;
  }

  const fetchPromise = (async () => {
    try {
      const metadata =
        await Promise.race([
          sock.groupMetadata(chatId),
          new Promise((_, rej) =>
            setTimeout(
              () => rej(new Error("timeout")),
              8000
            )
          )
        ]);

      groupMetadataCache.set(chatId, {
        data: metadata,
        ts: Date.now()
      });

      _capMap(
        groupMetadataCache,
        MAX_GROUP_META_CACHE
      );

      return metadata;
    } catch (err) {
      if (cached) {
        return cached.data;
      }

      return null;
    } finally {
      _pendingGroupFetches.delete(chatId);
    }
  })();

  _pendingGroupFetches.set(
    chatId,
    fetchPromise
  );

  return fetchPromise;
}

async function resolveDisplayNumber(
  jid,
  chatId,
  sock
) {
  if (!jid) {
    return "unknown";
  }

  const raw = jid
    .split("@")[0]
    .split(":")[0];

  const full = jid.split("@")[0];

  if (!jid.includes("@lid")) {
    return `+${raw}`;
  }

  const cached =
    lidPhoneCache.get(raw) ||
    lidPhoneCache.get(full) ||
    getPhoneFromLid(raw) ||
    getPhoneFromLid(full);

  if (cached) {
    return `+${cached}`;
  }

  const fromSignal =
    resolvePhoneFromLid(jid);

  if (fromSignal) {
    return `+${fromSignal}`;
  }

  if (
    chatId?.includes("@g.us") &&
    sock
  ) {
    try {
      const resolved =
        await resolveSenderFromGroup(
          jid,
          chatId,
          sock
        );

      if (resolved) {
        return `+${resolved}`;
      }
    } catch {}
  }

  return `LID:${raw.substring(0, 8)}...`;
}

async function generateRetrievalCaption(
  senderJid,
  retrieverJid,
  chatId,
  groupName,
  sock
) {
  const isGroup =
    chatId?.includes("@g.us");

  let resolvedGroupName =
    groupName;

  if (
    isGroup &&
    !resolvedGroupName &&
    sock
  ) {
    try {
      const metadata =
        await getCachedGroupMetadata(
          chatId,
          sock
        );

      if (metadata?.subject) {
        resolvedGroupName =
          metadata.subject;
      }
    } catch {}
  }

  const senderNumber =
    await resolveDisplayNumber(
      senderJid,
      chatId,
      sock
    );

  const isAutoDetect =
    retrieverJid === "auto-detect";

  const retrieverDisplay =
    isAutoDetect
      ? `${getCurrentBotName()} (Auto)`
      : await resolveDisplayNumber(
          retrieverJid,
          chatId,
          sock
        );

  const chatName =
    resolvedGroupName ||
    (
      isGroup
        ? chatId.split("@")[0]
        : "Private Chat"
    );

  const timeStr =
    new Date().toLocaleString(
      "en-US",
      {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
        timeZone:
          process.env.TIME_ZONE ||
          "Africa/Lagos"
      }
    );

  const botName =
    getCurrentBotName();

  const chatType =
    isGroup ? "Group" : "Chat";

  const caption =
    `╔═|〔  VIEW ONCE 〕\n` +
    `║\n` +
    `║ ▸ *From*      : ${senderNumber}\n` +
    `║ ▸ *Retrieved* : ${retrieverDisplay}\n` +
    `║ ▸ *${chatType}*      : ${chatName}\n` +
    `║ ▸ *Time*      : ${timeStr}\n` +
    `║\n` +
    `╚═|〔 ${botName} 〕`;

  return caption;
}

async function buildLidMapFromGroup(
  chatId,
  sock
) {
  const metadata =
    await getCachedGroupMetadata(
      chatId,
      sock
    );

  if (!metadata) {
    return 0;
  }

  const participants =
    metadata.participants || [];

  let mapped = 0;

  if (
    !groupDiagDone.has(chatId) &&
    participants.length > 0
  ) {
    groupDiagDone.add(chatId);

    _capSet(
      groupDiagDone,
      MAX_GROUP_DIAG
    );

    const sample =
      participants
        .slice(0, 3)
        .map(p => ({
          id: p.id || "none",
          lid: p.lid || "none",
          phoneNumber:
            p.phoneNumber || "none",
          admin:
            p.admin || "none",
          keys:
            Object.keys(p)
              .filter(k =>
                ![
                  "id",
                  "lid",
                  "admin",
                  "phoneNumber"
                ].includes(k)
              )
              .join(",")
        }));

    // participant structure debug log suppressed
  }

  for (const p of participants) {
    const {
      phoneNum,
      lidNum
    } = extractParticipantInfo(
      p,
      sock
    );

    if (
      phoneNum &&
      lidNum &&
      phoneNum !== lidNum
    ) {
      cacheLidPhone(
        lidNum,
        phoneNum
      );

      mapLidToPhone(
        lidNum,
        phoneNum
      );

      mapped++;
    }
  }

  return mapped;
}

    if (_cache_bot_mode && Object.keys(_cache_bot_mode).length === 0) {
      _cache_bot_mode = null;
    }
    if (_cache_whitelist && Object.keys(_cache_whitelist).length === 0) {
      _cache_whitelist = null;
    }
    if (_cache_blocked_users && Object.keys(_cache_blocked_users).length === 0) {
      _cache_blocked_users = null;
    }
    if (_cache_welcome_data && Object.keys(_cache_welcome_data).length === 0) {
      _cache_welcome_data = null;
    }
    if (_cache_status_logs && Object.keys(_cache_status_logs).length === 0) {
      _cache_status_logs = null;
    }
    if (_cache_member_detection && Object.keys(_cache_member_detection).length === 0) {
      _cache_member_detection = null;
    }
    if (_cache_antiviewonce_config && Object.keys(_cache_antiviewonce_config).length === 0) {
      _cache_antiviewonce_config = null;
    }
    if (_cache_antiviewonce_history && Object.keys(_cache_antiviewonce_history).length === 0) {
      _cache_antiviewonce_history = null;
    }
  } catch (err) {
    UltraCleanLogger.warning(`Config reload error: ${err.message}`);
  }
}

const _rawOwnerEnv = process.env.OWNER_NUMBER || process.env.OWNER || "";
const OWNER_NUMBER = _rawOwnerEnv
  ? _rawOwnerEnv.replace(/[^0-9]/g, "")
  : "";

const OWNER_LID = process.env.OWNER_LID || "";

global.OWNER_NUMBER = OWNER_NUMBER;
global.OWNER_LID = OWNER_LID;

const OWNER_JID = OWNER_NUMBER
  ? `${OWNER_NUMBER}@s.whatsapp.net`
  : "";

global.OWNER_JID = OWNER_JID;

let BOT_MODE = "public";

const _modeFromEnv = (
  process.env.MODE ||
  process.env.BOT_MODE ||
  ""
).toLowerCase();

if (
  [
    "public",
    "groups",
    "dms",
    "silent",
    "buttons",
    "channel",
    "default"
  ].includes(_modeFromEnv)
) {
  BOT_MODE = _modeFromEnv;
}

global.BOT_MODE = BOT_MODE;

const _envBotName =
  process.env.BOT_NAME ||
  process.env.BOT ||
  "";

if (_envBotName.trim()) {
  BOT_NAME = _envBotName.trim();
  global.BOT_NAME = BOT_NAME;
}

const _envTimeZone =
  process.env.TIME_ZONE ||
  process.env.TIMEZONE ||
  "Africa/Lagos";

process.env.TIME_ZONE = _envTimeZone;

const SESSION_ID =
  process.env.SESSION_ID ||
  process.env.SESSION ||
  "";

global.SESSION_ID = SESSION_ID;

const PORT =
  Number(process.env.PORT) ||
  Number(process.env.SERVER_PORT) ||
  10000;

global.PORT = PORT;

const HEALTH_PORT = PORT;

const DEFAULT_ANTIVIEWONCE_CONFIG = {
  enabled: false,
  mode: "owner",
  deleteOriginal: false
};

const prefixCache = DEFAULT_PREFIX;
let isPrefixless = prefixCache === "";

global.prefix = prefixCache;
global.CURRENT_PREFIX = prefixCache;
global.isPrefixless = isPrefixless;

function loadPrefixFromFiles() {
  try {
    if (
      fs.existsSync(PREFIX_CONFIG_FILE)
    ) {
      const data =
        JSON.parse(
          fs.readFileSync(
            PREFIX_CONFIG_FILE,
            "utf8"
          )
        );

      if (
        data &&
        typeof data.prefix === "string"
      ) {
        return data.prefix;
      }
    }
  } catch {}

  return DEFAULT_PREFIX;
}

function savePrefixToFile(prefix) {
  try {
    fs.writeFileSync(
      PREFIX_CONFIG_FILE,
      JSON.stringify(
        { prefix },
        null,
        2
      )
    );
  } catch (err) {
    UltraCleanLogger.warning(
      `Failed to save prefix: ${err.message}`
    );
  }
}

function getCurrentPrefix() {
  return prefixCache;
}

function setCurrentPrefix(newPrefix) {
  const value =
    typeof newPrefix === "string"
      ? newPrefix
      : DEFAULT_PREFIX;

  savePrefixToFile(value);

  process.env.PREFIX = value;
  global.prefix = value;
  global.CURRENT_PREFIX = value;
  global.isPrefixless = value === "";
}

function isOwnerJid(jid) {
  if (!jid) {
    return false;
  }

  const normalized =
    String(jid)
      .split("@")[0]
      .split(":")[0]
      .replace(/[^0-9]/g, "");

  if (
    OWNER_NUMBER &&
    normalized === OWNER_NUMBER
  ) {
    return true;
  }

  if (
    OWNER_LID &&
    String(jid) === OWNER_LID
  ) {
    return true;
  }

  return false;
}

function getOwnerNumber() {
  if (OWNER_NUMBER) {
    return OWNER_NUMBER;
  }

  try {
    if (
      currentSock?.user?.id &&
      !currentSock.user.id.includes("@lid")
    ) {
      return currentSock.user.id
        .split("@")[0]
        .split(":")[0]
        .replace(/[^0-9]/g, "");
    }
  } catch {}

  return "";
}

function getOwnerJid() {
  const number =
    getOwnerNumber();

  return number
    ? `${number}@s.whatsapp.net`
    : OWNER_JID;
}

function normalizeJid(jid) {
  if (!jid) {
    return "";
  }

  const value =
    String(jid).trim();

  if (
    value.includes("@")
  ) {
    return value;
  }

  const number =
    value
      .replace(/[^0-9]/g, "");

  if (!number) {
    return "";
  }

  return `${number}@s.whatsapp.net`;
}

function isGroupJid(jid) {
  return Boolean(
    jid &&
    String(jid).endsWith("@g.us")
  );
}

function isPrivateJid(jid) {
  return Boolean(
    jid &&
    (
      String(jid).endsWith("@s.whatsapp.net") ||
      String(jid).endsWith("@lid")
    )
  );
}

function getChatType(jid) {
  if (isGroupJid(jid)) {
    return "group";
  }

  if (isPrivateJid(jid)) {
    return "private";
  }

  return "unknown";
}

function safeString(value) {
  if (
    value === null ||
    value === undefined
  ) {
    return "";
  }

  try {
    return String(value);
  } catch {
    return "";
  }
}

function safeJsonParse(value, fallback = null) {
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

function readJsonFile(file, fallback = {}) {
  try {
    if (!fs.existsSync(file)) {
      return fallback;
    }

    return JSON.parse(
      fs.readFileSync(
        file,
        "utf8"
      )
    );
  } catch {
    return fallback;
  }
}

function writeJsonFile(file, data) {
  try {
    fs.writeFileSync(
      file,
      JSON.stringify(
        data,
        null,
        2
      )
    );

    return true;
  } catch (err) {
    UltraCleanLogger.warning(
      `Failed writing ${file}: ${err.message}`
    );

    return false;
  }
}

function ensureDirectory(dir) {
  try {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(
        dir,
        {
          recursive: true
        }
      );
    }

    return true;
  } catch (err) {
    UltraCleanLogger.warning(
      `Failed creating directory ${dir}: ${err.message}`
    );

    return false;
  }
}

ensureDirectory(
  path.join(__dirname, "data")
);

ensureDirectory(
  path.join(__dirname, "session")
);

function getCurrentBotNameSafe() {
  try {
    return getCurrentBotName();
  } catch {
    return (
      global.BOT_NAME ||
      BOT_NAME ||
      "GAAJU-MD ULTRA"
    );
  }
}

function getBotPrefix() {
  try {
    return getCurrentPrefix();
  } catch {
    return DEFAULT_PREFIX;
  }
}

function isCommandMessage(text) {
  if (!text) {
    return false;
  }

  const prefix =
    getBotPrefix();

  if (!prefix) {
    return true;
  }

  return String(text)
    .startsWith(prefix);
}

function stripCommandPrefix(text) {
  if (!text) {
    return "";
  }

  const prefix =
    getBotPrefix();

  if (
    prefix &&
    String(text).startsWith(prefix)
  ) {
    return String(text)
      .slice(prefix.length)
      .trim();
  }

  return String(text).trim();
}

function parseCommand(text) {
  const clean =
    stripCommandPrefix(text);

  if (!clean) {
    return {
      command: "",
      args: []
    };
  }

  const parts =
    clean.split(/\s+/);

  const command =
    (parts.shift() || "")
      .toLowerCase();

  return {
    command,
    args: parts
  };
}

function getMessageText(message) {
  try {
    const normalized =
      normalizeMessageContent(
        message
      );

    if (!normalized) {
      return "";
    }

    if (
      normalized.conversation
    ) {
      return normalized.conversation;
    }

    if (
      normalized.extendedTextMessage?.text
    ) {
      return normalized
        .extendedTextMessage
        .text;
    }

    if (
      normalized.imageMessage?.caption
    ) {
      return normalized
        .imageMessage
        .caption;
    }

    if (
      normalized.videoMessage?.caption
    ) {
      return normalized
        .videoMessage
        .caption;
    }

    if (
      normalized.documentMessage?.caption
    ) {
      return normalized
        .documentMessage
        .caption;
    }

    if (
      normalized.buttonsResponseMessage
        ?.selectedButtonId
    ) {
      return normalized
        .buttonsResponseMessage
        .selectedButtonId;
    }

    if (
      normalized.listResponseMessage
        ?.singleSelectReply
        ?.selectedRowId
    ) {
      return normalized
        .listResponseMessage
        .singleSelectReply
        .selectedRowId;
    }

    if (
      normalized.templateButtonReplyMessage
        ?.selectedId
    ) {
      return normalized
        .templateButtonReplyMessage
        .selectedId;
    }

    return "";
  } catch {
    return "";
  }
}

function getSenderJid(msg) {
  try {
    return (
      msg?.key?.participant ||
      msg?.key?.remoteJid ||
      ""
    );
  } catch {
    return "";
  }
}

function getChatJid(msg) {
  try {
    return (
      msg?.key?.remoteJid ||
      ""
    );
  } catch {
    return "";
  }
}

function isFromMe(msg) {
  try {
    return Boolean(
      msg?.key?.fromMe
    );
  } catch {
    return false;
  }
}

function isStatusMessage(msg) {
  try {
    return (
      msg?.key?.remoteJid ===
      "status@broadcast"
    );
  } catch {
    return false;
  }
}

function getMessageId(msg) {
  try {
    return (
      msg?.key?.id ||
      ""
    );
  } catch {
    return "";
  }
}

function getMessageTimestamp(msg) {
  try {
    const ts =
      msg?.messageTimestamp;

    if (
      typeof ts === "number"
    ) {
      return ts;
    }

    if (
      typeof ts === "object" &&
      ts?.low
    ) {
      return Number(ts.low);
    }

    return 0;
  } catch {
    return 0;
  }
}

function getQuotedMessage(msg) {
  try {
    const context =
      msg?.message?.extendedTextMessage
        ?.contextInfo ||
      msg?.message?.imageMessage
        ?.contextInfo ||
      msg?.message?.videoMessage
        ?.contextInfo ||
      msg?.message?.documentMessage
        ?.contextInfo;

    return (
      context?.quotedMessage ||
      null
    );
  } catch {
    return null;
  }
}

function getQuotedParticipant(msg) {
  try {
    const context =
      msg?.message?.extendedTextMessage
        ?.contextInfo ||
      msg?.message?.imageMessage
        ?.contextInfo ||
      msg?.message?.videoMessage
        ?.contextInfo ||
      msg?.message?.documentMessage
        ?.contextInfo;

    return (
      context?.participant ||
      ""
    );
  } catch {
    return "";
  }
}

function getQuotedStanzaId(msg) {
  try {
    const context =
      msg?.message?.extendedTextMessage
        ?.contextInfo ||
      msg?.message?.imageMessage
        ?.contextInfo ||
      msg?.message?.videoMessage
        ?.contextInfo ||
      msg?.message?.documentMessage
        ?.contextInfo;

    return (
      context?.stanzaId ||
      ""
    );
  } catch {
    return "";
  }
}

function getMentions(msg) {
  try {
    const context =
      msg?.message?.extendedTextMessage
        ?.contextInfo ||
      msg?.message?.imageMessage
        ?.contextInfo ||
      msg?.message?.videoMessage
        ?.contextInfo ||
      msg?.message?.documentMessage
        ?.contextInfo;

    return (
      context?.mentionedJid ||
      []
    );
  } catch {
    return [];
  }
}

function hasMediaMessage(msg) {
  try {
    const normalized =
      normalizeMessageContent(
        msg?.message
      );

    if (!normalized) {
      return false;
    }

    return Boolean(
      normalized.imageMessage ||
      normalized.videoMessage ||
      normalized.audioMessage ||
      normalized.documentMessage ||
      normalized.stickerMessage
    );
  } catch {
    return false;
  }
}

function getMediaType(msg) {
  try {
    const normalized =
      normalizeMessageContent(
        msg?.message
      );

    if (!normalized) {
      return "";
    }

    if (
      normalized.imageMessage
    ) {
      return "image";
    }

    if (
      normalized.videoMessage
    ) {
      return "video";
    }

    if (
      normalized.audioMessage
    ) {
      return "audio";
    }

    if (
      normalized.documentMessage
    ) {
      return "document";
    }

    if (
      normalized.stickerMessage
    ) {
      return "sticker";
    }

    return "";
  } catch {
    return "";
  }
}

function getFileNameFromMessage(msg) {
  try {
    const normalized =
      normalizeMessageContent(
        msg?.message
      );

    return (
      normalized
        ?.documentMessage
        ?.fileName ||
      ""
    );
  } catch {
    return "";
  }
}

function getMimeTypeFromMessage(msg) {
  try {
    const normalized =
      normalizeMessageContent(
        msg?.message
      );

    return (
      normalized
        ?.documentMessage
        ?.mimetype ||
      normalized
        ?.imageMessage
        ?.mimetype ||
      normalized
        ?.videoMessage
        ?.mimetype ||
      normalized
        ?.audioMessage
        ?.mimetype ||
      ""
    );
  } catch {
    return "";
  }
}

  return {
    success: true,
    prefix: getCurrentPrefix(),
    isPrefixless
  };
}

function updateTerminalHeader() {
  try {
    if (process.stdout.isTTY) {
      process.stdout.write("\x1b[2J\x1b[H");
    }
  } catch {}
}

function normalizePrefix(prefix) {
  if (
    prefix === null ||
    prefix === undefined
  ) {
    return DEFAULT_PREFIX;
  }

  const value =
    String(prefix).trim();

  if (
    value === "none" ||
    value === "\"\"" ||
    value === "''"
  ) {
    return "";
  }

  return value;
}

function getPrefixDisplay() {
  const prefix =
    getCurrentPrefix();

  return prefix
    ? `"${prefix}"`
    : "prefixless";
}

function commandMatches(
  command,
  aliases = []
) {
  if (!command) {
    return false;
  }

  const normalized =
    String(command)
      .toLowerCase()
      .trim();

  if (
    normalized === ""
  ) {
    return false;
  }

  return aliases.some(
    alias =>
      normalized ===
      String(alias)
        .toLowerCase()
        .trim()
  );
}

function isAdminJid(jid) {
  if (!jid) {
    return false;
  }

  if (isOwnerJid(jid)) {
    return true;
  }

  try {
    return isSudoJid(jid);
  } catch {
    return false;
  }
}

function isAdminNumber(number) {
  if (!number) {
    return false;
  }

  const normalized =
    String(number)
      .replace(/[^0-9]/g, "");

  if (
    OWNER_NUMBER &&
    normalized === OWNER_NUMBER
  ) {
    return true;
  }

  try {
    return isSudoNumber(
      normalized
    );
  } catch {
    return false;
  }
}

function getSenderNumber(jid) {
  if (!jid) {
    return "";
  }

  const raw =
    String(jid)
      .split("@")[0]
      .split(":")[0]
      .replace(/[^0-9]/g, "");

  if (
    String(jid).includes("@lid")
  ) {
    try {
      const resolved =
        resolvePhoneFromLid(jid);

      if (resolved) {
        return resolved;
      }
    } catch {}
  }

  return raw;
}

function getSenderDisplayName(msg) {
  try {
    return (
      msg?.pushName ||
      msg?.verifiedBizName ||
      msg?.key?.participant ||
      msg?.key?.remoteJid ||
      "Unknown"
    );
  } catch {
    return "Unknown";
  }
}

function getGroupNameFromMessage(
  msg
) {
  try {
    return (
      msg?.groupMetadata?.subject ||
      ""
    );
  } catch {
    return "";
  }
}

function getCommandSenderInfo(msg) {
  const senderJid =
    getSenderJid(msg);

  return {
    jid: senderJid,
    number:
      getSenderNumber(
        senderJid
      ),
    name:
      getSenderDisplayName(
        msg
      ),
    isOwner:
      isOwnerJid(
        senderJid
      ),
    isAdmin:
      isAdminJid(
        senderJid
      )
  };
}

function getBotMode() {
  return (
    BOT_MODE ||
    process.env.BOT_MODE ||
    process.env.MODE ||
    "public"
  ).toLowerCase();
}

function modeAllowsMessage(
  chatJid,
  senderJid
) {
  const mode =
    getBotMode();

  if (
    mode === "public" ||
    mode === "default"
  ) {
    return true;
  }

  if (
    mode === "silent"
  ) {
    return isAdminJid(
      senderJid
    );
  }

  if (
    mode === "groups"
  ) {
    return isGroupJid(
      chatJid
    );
  }

  if (
    mode === "dms"
  ) {
    return isPrivateJid(
      chatJid
    );
  }

  if (
    mode === "buttons"
  ) {
    return true;
  }

  if (
    mode === "channel"
  ) {
    return (
      String(chatJid)
        .includes("@newsletter")
    );
  }

  return true;
}

function getModeLabel() {
  const mode =
    getBotMode();

  switch (mode) {
    case "public":
      return "Public";

    case "groups":
      return "Groups";

    case "dms":
      return "DMs";

    case "silent":
      return "Silent";

    case "buttons":
      return "Buttons";

    case "channel":
      return "Channel";

    default:
      return mode;
  }
}

function setBotMode(
  mode
) {
  const validModes = [
    "public",
    "groups",
    "dms",
    "silent",
    "buttons",
    "channel",
    "default"
  ];

  const normalized =
    String(mode || "")
      .trim()
      .toLowerCase();

  if (
    !validModes.includes(
      normalized
    )
  ) {
    return {
      success: false,
      error:
        `Invalid mode: ${mode}`
    };
  }

  BOT_MODE =
    normalized;

  process.env.BOT_MODE =
    normalized;

  global.BOT_MODE =
    normalized;

  _cache_bot_mode = {
    mode: normalized
  };

  _saveConfigCache(
    "bot_mode",
    _cache_bot_mode
  );

  updateWebStatus({
    botMode:
      normalized
  });

  return {
    success: true,
    mode:
      normalized
  };
}

function getBotSettings() {
  return (
    _cache_bot_settings ||
    {}
  );
}

function getOwnerData() {
  return (
    _cache_owner_data ||
    {}
  );
}

function getWhitelistData() {
  return (
    _cache_whitelist ||
    {
      whitelist: []
    }
  );
}

function getBlockedUsersData() {
  return (
    _cache_blocked_users ||
    {
      blocked: []
    }
  );
}

function isWhitelistedUser(
  jid
) {
  if (!jid) {
    return false;
  }

  const number =
    getSenderNumber(
      jid
    );

  const data =
    getWhitelistData();

  const list =
    Array.isArray(
      data.whitelist
    )
      ? data.whitelist
      : [];

  return list.some(
    item => {
      const normalized =
        String(item)
          .replace(
            /[^0-9]/g,
            ""
          );

      return (
        normalized ===
        number
      );
    }
  );
}

function isBlockedUser(
  jid
) {
  if (!jid) {
    return false;
  }

  const number =
    getSenderNumber(
      jid
    );

  const data =
    getBlockedUsersData();

  const list =
    Array.isArray(
      data.blocked
    )
      ? data.blocked
      : [];

  return list.some(
    item => {
      const normalized =
        String(item)
          .replace(
            /[^0-9]/g,
            ""
          );

      return (
        normalized ===
        number
      );
    }
  );
}

function shouldProcessMessage(
  msg
) {
  if (!msg) {
    return false;
  }

  if (
    isStatusMessage(
      msg
    )
  ) {
    return false;
  }

  if (
    msg?.key?.fromMe
  ) {
    return false;
  }

  const chatJid =
    getChatJid(
      msg
    );

  const senderJid =
    getSenderJid(
      msg
    );

  if (
    !chatJid ||
    !senderJid
  ) {
    return false;
  }

  if (
    isBlockedUser(
      senderJid
    )
  ) {
    return false;
  }

  if (
    !modeAllowsMessage(
      chatJid,
      senderJid
    )
  ) {
    return false;
  }

  return true;
}

function extractTextFromMessage(
  msg
) {
  return getMessageText(
    msg?.message
  );
}

function getCommandFromMessage(
  msg
) {
  const text =
    extractTextFromMessage(
      msg
    );

  if (!text) {
    return {
      text: "",
      command: "",
      args: []
    };
  }

  const parsed =
    parseCommand(
      text
    );

  return {
    text,
    command:
      parsed.command,
    args:
      parsed.args
  };
}

function createMessageContext(
  msg,
  sock
) {
  const chatJid =
    getChatJid(
      msg
    );

  const senderJid =
    getSenderJid(
      msg
    );

  const senderInfo =
    getCommandSenderInfo(
      msg
    );

  const commandInfo =
    getCommandFromMessage(
      msg
    );

  return {
    msg,
    sock,
    chatJid,
    senderJid,
    senderNumber:
      senderInfo.number,
    senderName:
      senderInfo.name,
    isOwner:
      senderInfo.isOwner,
    isAdmin:
      senderInfo.isAdmin,
    isGroup:
      isGroupJid(
        chatJid
      ),
    groupName:
      getGroupNameFromMessage(
        msg
      ),
    text:
      commandInfo.text,
    command:
      commandInfo.command,
    args:
      commandInfo.args,
    prefix:
      getCurrentPrefix(),
    botName:
      getCurrentBotNameSafe()
  };
}

function markActiveCommand(
  context
) {
  try {
    setActiveCommand(
      context.chatJid,
      context.command,
      context.args,
      context.senderJid
    );
  } catch {}
}

function clearActiveCommandForContext(
  context
) {
  try {
    clearActiveCommand(
      context.chatJid
    );
  } catch {}
}

async function sendText(
  sock,
  jid,
  text,
  options = {}
) {
  if (
    !sock ||
    !jid ||
    text === undefined ||
    text === null
  ) {
    return null;
  }

  const value =
    String(text);

  if (!value) {
    return null;
  }

  try {
    const sendOptions = {
      ...options
    };

    const presence =
      getPresenceType(
        jid
      );

    if (
      presence &&
      typeof sock.sendPresenceUpdate ===
        "function"
    ) {
      try {
        await sock.sendPresenceUpdate(
          presence,
          resolvePresenceJid(
            jid
          )
        );

        await new Promise(
          resolve =>
            setTimeout(
              resolve,
              100
            )
        );
      } catch {}
    }

    return await sock.sendMessage(
      jid,
      {
        text: value
      },
      sendOptions
    );
  } catch (err) {
    UltraCleanLogger.error(
      `Failed to send message: ${err.message}`
    );

    return null;
  }
}

async function sendReply(
  context,
  text,
  options = {}
) {
  if (!context?.sock) {
    return null;
  }

  return sendText(
    context.sock,
    context.chatJid,
    text,
    options
  );
}

async function sendReaction(
  sock,
  jid,
  messageKey,
  emoji
) {
  if (
    !sock ||
    !jid ||
    !messageKey
  ) {
    return null;
  }

  try {
    return await sock.sendMessage(
      jid,
      {
        react: {
          text:
            emoji || "",
          key:
            messageKey
        }
      }
    );
  } catch {
    return null;
  }
}

async function markRead(
  sock,
  key
) {
  if (
    !sock ||
    !key
  ) {
    return;
  }

  try {
    if (
      typeof sock.readMessages ===
      "function"
    ) {
      await sock.readMessages([
        key
      ]);
    }
  } catch {}
}

async function sendTyping(
  sock,
  jid,
  duration = 100
) {
  if (
    !sock ||
    !jid
  ) {
    return;
  }

  const resolved =
    resolvePresenceJid(
      jid
    );

  try {
    await sock.sendPresenceUpdate(
      "composing",
      resolved
    );

    await new Promise(
      resolve =>
        setTimeout(
          resolve,
          duration
        )
    );

    await sock.sendPresenceUpdate(
      "paused",
      resolved
    );
  } catch {}
}

async function downloadMedia(
  msg,
  type
) {
  try {
    if (
      !msg ||
      !msg.message
    ) {
      return null;
    }

    const normalized =
      normalizeMessageContent(
        msg.message
      );

    if (!normalized) {
      return null;
    }

    let mediaMessage =
      null;

    if (
      type === "image"
    ) {
      mediaMessage =
        normalized.imageMessage;
    } else if (
      type === "video"
    ) {
      mediaMessage =
        normalized.videoMessage;
    } else if (
      type === "audio"
    ) {
      mediaMessage =
        normalized.audioMessage;
    } else if (
      type === "document"
    ) {
      mediaMessage =
        normalized.documentMessage;
    } else if (
      type === "sticker"
    ) {
      mediaMessage =
        normalized.stickerMessage;
    }

    if (!mediaMessage) {
      return null;
    }

    const stream =
      await downloadContentFromMessage(
        mediaMessage,
        type
      );

    const chunks = [];

    for await (
      const chunk of stream
    ) {
      chunks.push(
        chunk
      );
    }

    return Buffer.concat(
      chunks
    );
  } catch (err) {
    UltraCleanLogger.warning(
      `Media download failed: ${err.message}`
    );

    return null;
  }
}

function getExtensionFromMime(
  mime
) {
  if (!mime) {
    return "";
  }

  const normalized =
    String(mime)
      .toLowerCase();

  const map = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/gif": "gif",
    "video/mp4": "mp4",
    "audio/mpeg": "mp3",
    "audio/mp4": "m4a",
    "audio/ogg": "ogg",
    "audio/wav": "wav",
    "application/pdf": "pdf",
    "application/zip": "zip"
  };

  return (
    map[normalized] ||
    ""
  );
}

function ensureFileExtension(
  fileName,
  mime
) {
  const name =
    String(
      fileName ||
      "file"
    );

  if (
    path.extname(
      name
    )
  ) {
    return name;
  }

  const ext =
    getExtensionFromMime(
      mime
    );

  return ext
    ? `${name}.${ext}`
    : name;
}

function sanitizeFileName(
  fileName
) {
  return String(
    fileName ||
    "file"
  )
    .replace(
      /[<>:"/\\|?*\x00-\x1F]/g,
      "_"
    )
    .slice(
      0,
      180
    );
}

async function saveMedia(
  msg,
  type,
  targetDir
) {
  try {
    const buffer =
      await downloadMedia(
        msg,
        type
      );

    if (!buffer) {
      return null;
    }

    ensureDirectory(
      targetDir
    );

    const mime =
      getMimeTypeFromMessage(
        msg
      );

    let fileName =
      getFileNameFromMessage(
        msg
      );

    if (!fileName) {
      const ext =
        getExtensionFromMime(
          mime
        );

      fileName =
        `${Date.now()}.${ext || type}`;
    }

    fileName =
      sanitizeFileName(
        ensureFileExtension(
          fileName,
          mime
        )
      );

    const filePath =
      path.join(
        targetDir,
        fileName
      );

    fs.writeFileSync(
      filePath,
      buffer
    );

    return {
      path:
        filePath,
      fileName,
      mime,
      size:
        buffer.length
    };
  } catch (err) {
    UltraCleanLogger.warning(
      `Failed saving media: ${err.message}`
    );

    return null;
  }
}

    }
  }

  loadWhitelist() {
    try {
      const whitelist = _cache_whitelist;
      if (whitelist && Array.isArray(whitelist)) {
        whitelist.forEach(jid => {
          if (jid) {
            const cleaned = this.cleanJid(jid);
            this.ownerJids.add(cleaned.cleanJid);
            if (cleaned.isLid) {
              this.ownerLids.add(jid);
            }
          }
        });
      }
    } catch (e) {}
  }

  cleanJid(jid) {
    if (!jid || typeof jid !== "string") {
      return {
        cleanJid: null,
        cleanNumber: null,
        isLid: false
      };
    }

    const raw = jid.trim();

    if (raw.endsWith("@lid")) {
      return {
        cleanJid: raw,
        cleanNumber: raw.split("@")[0],
        isLid: true
      };
    }

    if (raw.endsWith("@s.whatsapp.net")) {
      const number = raw.split("@")[0].replace(/\D/g, "");
      return {
        cleanJid: `${number}@s.whatsapp.net`,
        cleanNumber: number,
        isLid: false
      };
    }

    if (raw.includes("@")) {
      const number = raw.split("@")[0].replace(/\D/g, "");
      return {
        cleanJid: `${number}@s.whatsapp.net`,
        cleanNumber: number,
        isLid: raw.includes("@lid")
      };
    }

    const number = raw.replace(/\D/g, "");

    return {
      cleanJid: `${number}@s.whatsapp.net`,
      cleanNumber: number,
      isLid: false
    };
  }

  addOwnerJid(jid) {
    try {
      if (!jid) {
        return;
      }

      const cleaned = this.cleanJid(jid);

      if (cleaned.cleanJid) {
        this.ownerJids.add(cleaned.cleanJid);
      }

      if (cleaned.isLid) {
        this.ownerLids.add(jid);
      }

      if (!this.owner && cleaned.cleanJid) {
        this.owner = {
          rawJid: jid,
          cleanJid: cleaned.cleanJid,
          cleanNumber: cleaned.cleanNumber,
          isLid: cleaned.isLid,
          linkedAt: new Date().toISOString()
        };
      }
    } catch (e) {}
  }

  isOwnerJid(jid) {
    try {
      if (!jid) {
        return false;
      }

      const cleaned = this.cleanJid(jid);

      if (this.ownerJids.has(cleaned.cleanJid)) {
        return true;
      }

      if (this.ownerLids.has(jid)) {
        return true;
      }

      if (cleaned.cleanNumber) {
        for (const ownerJid of this.ownerJids) {
          const ownerCleaned = this.cleanJid(ownerJid);

          if (
            ownerCleaned.cleanNumber &&
            ownerCleaned.cleanNumber === cleaned.cleanNumber
          ) {
            return true;
          }
        }
      }

      return false;
    } catch (e) {
      return false;
    }
  }

  getOwner() {
    return this.owner;
  }

  getOwnerNumber() {
    return this.owner ? this.owner.cleanNumber : null;
  }

  getOwnerJid() {
    return this.owner ? this.owner.cleanJid : null;
  }

  getOwnerLid() {
    if (this.owner && this.owner.isLid) {
      return this.owner.rawJid;
    }

    return this.ownerLids.values().next().value || null;
  }
}

const jidManager = new JidManager();

function isOwnerJid(jid) {
  return jidManager.isOwnerJid(jid);
}

function getOwnerNumber() {
  return jidManager.getOwnerNumber();
}

function getOwnerJid() {
  return jidManager.getOwnerJid();
}

function getOwnerLid() {
  return jidManager.getOwnerLid();
}

function addOwnerJid(jid) {
  jidManager.addOwnerJid(jid);
}

function normalizePhoneNumber(number) {
  if (!number) {
    return "";
  }

  return String(number)
    .replace(/\D/g, "")
    .replace(/^0+/, "");
}

function normalizeJid(jid) {
  if (!jid) {
    return "";
  }

  const value = String(jid).trim();

  if (value.endsWith("@s.whatsapp.net")) {
    return value;
  }

  if (value.endsWith("@lid")) {
    return value;
  }

  const number = normalizePhoneNumber(value);

  return number ? `${number}@s.whatsapp.net` : "";
}

function jidToNumber(jid) {
  if (!jid) {
    return "";
  }

  return String(jid)
    .split("@")[0]
    .replace(/\D/g, "");
}

function isSameJid(a, b) {
  const na = normalizeJid(a);
  const nb = normalizeJid(b);

  if (!na || !nb) {
    return false;
  }

  return na === nb;
}

function isGroupJid(jid) {
  return typeof jid === "string" && jid.endsWith("@g.us");
}

function isNewsletterJid(jid) {
  return (
    typeof jid === "string" &&
    (
      jid.endsWith("@newsletter") ||
      jid.endsWith("@broadcast")
    )
  );
}

function isStatusJid(jid) {
  return jid === "status@broadcast";
}

function isPrivateJid(jid) {
  return (
    typeof jid === "string" &&
    jid.endsWith("@s.whatsapp.net")
  );
}

function getMessageSender(msg) {
  try {
    return (
      msg?.key?.participant ||
      msg?.participant ||
      msg?.key?.remoteJid ||
      ""
    );
  } catch {
    return "";
  }
}

function getRemoteJid(msg) {
  try {
    return msg?.key?.remoteJid || "";
  } catch {
    return "";
  }
}

function isFromMe(msg) {
  try {
    return Boolean(msg?.key?.fromMe);
  } catch {
    return false;
  }
}

function getMessageId(msg) {
  try {
    return msg?.key?.id || "";
  } catch {
    return "";
  }
}

function getMessageText(msg) {
  try {
    const message = msg?.message;

    if (!message) {
      return "";
    }

    if (message.conversation) {
      return message.conversation;
    }

    if (message.extendedTextMessage?.text) {
      return message.extendedTextMessage.text;
    }

    if (message.imageMessage?.caption) {
      return message.imageMessage.caption;
    }

    if (message.videoMessage?.caption) {
      return message.videoMessage.caption;
    }

    if (message.documentMessage?.caption) {
      return message.documentMessage.caption;
    }

    if (message.buttonsResponseMessage?.selectedButtonId) {
      return message.buttonsResponseMessage.selectedButtonId;
    }

    if (message.listResponseMessage?.singleSelectReply?.selectedRowId) {
      return message.listResponseMessage.singleSelectReply.selectedRowId;
    }

    if (
      message.templateButtonReplyMessage?.selectedId
    ) {
      return message.templateButtonReplyMessage.selectedId;
    }

    return "";
  } catch {
    return "";
  }
}

function getMessageType(msg) {
  try {
    const message = msg?.message;

    if (!message) {
      return "";
    }

    return Object.keys(message)[0] || "";
  } catch {
    return "";
  }
}

function extractCommand(text) {
  if (!text || typeof text !== "string") {
    return null;
  }

  const trimmed = text.trim();

  if (!trimmed) {
    return null;
  }

  const prefix = getCurrentPrefix();

  if (isPrefixlessMode()) {
    const parts = trimmed.split(/\s+/);
    const command = parts.shift()?.toLowerCase();

    if (!command) {
      return null;
    }

    return {
      command,
      args: parts,
      text: trimmed,
      prefix: ""
    };
  }

  if (!trimmed.startsWith(prefix)) {
    return null;
  }

  const withoutPrefix = trimmed
    .slice(prefix.length)
    .trim();

  if (!withoutPrefix) {
    return null;
  }

  const parts = withoutPrefix.split(/\s+/);
  const command = parts.shift()?.toLowerCase();

  if (!command) {
    return null;
  }

  return {
    command,
    args: parts,
    text: withoutPrefix,
    prefix
  };
}

function hasCommandPrefix(text) {
  if (!text || typeof text !== "string") {
    return false;
  }

  const trimmed = text.trim();

  if (!trimmed) {
    return false;
  }

  if (isPrefixlessMode()) {
    return true;
  }

  return trimmed.startsWith(getCurrentPrefix());
}

function shouldIgnoreMessage(msg) {
  try {
    if (!msg || !msg.key) {
      return true;
    }

    const remoteJid = msg.key.remoteJid;

    if (!remoteJid) {
      return true;
    }

    if (isStatusJid(remoteJid)) {
      return true;
    }

    if (isNewsletterJid(remoteJid)) {
      return true;
    }

    return false;
  } catch {
    return true;
  }
}

function getBotMode() {
  return BOT_MODE || "public";
}

function isPublicMode() {
  return getBotMode().toLowerCase() === "public";
}

function isPrivateMode() {
  return getBotMode().toLowerCase() === "private";
}

function isWhitelistMode() {
  return getBotMode().toLowerCase() === "whitelist";
}

function isUserAllowed(jid) {
  try {
    if (isOwnerJid(jid)) {
      return true;
    }

    if (isPublicMode()) {
      return true;
    }

    const normalized = normalizeJid(jid);

    if (!normalized) {
      return false;
    }

    return WHITELIST.has(normalized);
  } catch {
    return false;
  }
}

function isCommandAllowed(msg) {
  try {
    const sender = getMessageSender(msg);

    if (isOwnerJid(sender)) {
      return true;
    }

    if (isPrivateMode()) {
      return false;
    }

    if (isWhitelistMode()) {
      return isUserAllowed(sender);
    }

    return true;
  } catch {
    return false;
  }
}

async function sendSimpleText(jid, text, options = {}) {
  try {
    if (!SOCKET_INSTANCE || !jid || !text) {
      return null;
    }

    return await SOCKET_INSTANCE.sendMessage(
      jid,
      {
        text: String(text)
      },
      options
    );
  } catch (error) {
    UltraCleanLogger.error(
      `❌ Failed to send text: ${error.message}`
    );

    return null;
  }
}

async function sendSimpleReply(msg, text) {
  try {
    const jid = getRemoteJid(msg);

    if (!jid) {
      return null;
    }

    return await sendSimpleText(
      jid,
      text,
      {
        quoted: msg
      }
    );
  } catch {
    return null;
  }
}

async function markMessageRead(msg) {
  try {
    if (!SOCKET_INSTANCE || !msg?.key) {
      return;
    }

    await SOCKET_INSTANCE.readMessages([
      msg.key
    ]);
  } catch {}
}

async function sendPresence(jid, presence) {
  try {
    if (!SOCKET_INSTANCE || !jid) {
      return;
    }

    await SOCKET_INSTANCE.sendPresenceUpdate(
      presence,
      jid
    );
  } catch {}
}

async function simulateTyping(jid, duration = 1200) {
  try {
    await sendPresence(jid, "composing");

    await delay(
      Math.max(
        200,
        Math.min(duration, 5000)
      )
    );

    await sendPresence(jid, "paused");
  } catch {}
}

async function safeSendReply(msg, text) {
  try {
    const jid = getRemoteJid(msg);

    if (!jid) {
      return null;
    }

    return await SOCKET_INSTANCE.sendMessage(
      jid,
      {
        text: String(text)
      },
      {
        quoted: msg
      }
    );
  } catch (error) {
    UltraCleanLogger.error(
      `❌ Reply failed: ${error.message}`
    );

    return null;
  }
}

async function safeSendMessage(jid, content, options = {}) {
  try {
    if (!SOCKET_INSTANCE || !jid) {
      return null;
    }

    return await SOCKET_INSTANCE.sendMessage(
      jid,
      content,
      options
    );
  } catch (error) {
    UltraCleanLogger.error(
      `❌ Message send failed: ${error.message}`
    );

    return null;
  }
}

function registerInterval(interval) {
  try {
    if (interval) {
      _allManagedIntervals.push(interval);
    }

    return interval;
  } catch {
    return interval;
  }
}

function clearManagedIntervals() {
  try {
    for (const interval of _allManagedIntervals) {
      try {
        clearInterval(interval);
      } catch {}
    }

    _allManagedIntervals = [];
  } catch {}
}

function updateActivity() {
  lastActivityTime = Date.now();
}

function getConnectionUptime() {
  if (!connectionOpenTime) {
    return 0;
  }

  return Date.now() - connectionOpenTime;
}

function isSocketConnected() {
  return Boolean(
    SOCKET_INSTANCE &&
    isConnected
  );
}

function setSocketInstance(sock) {
  SOCKET_INSTANCE = sock;
}

function clearSocketInstance() {
  SOCKET_INSTANCE = null;
  isConnected = false;
}

function setConnectionState(state) {
  isConnected = Boolean(state);

  if (isConnected) {
    connectionOpenTime = Date.now();
    connectionAttempts = 0;
    updateActivity();
  }
}

function getConnectionState() {
  return {
    connected: isConnected,
    uptime: getConnectionUptime(),
    attempts: connectionAttempts,
    lastActivity: lastActivityTime
  };
}

function logConnectionState() {
  const state = getConnectionState();

  UltraCleanLogger.info(
    `📡 Connection state: ${state.connected ? "CONNECTED" : "DISCONNECTED"}`
  );
}

async function sendConnectionNotice(jid, text) {
  try {
    if (!jid || !text) {
      return;
    }

    const now = Date.now();

    if (
      now - _lastConnectionMsgTime <
      _MSG_COOLDOWN_MS
    ) {
      return;
    }

    _lastConnectionMsgTime = now;

    await sendSimpleText(
      jid,
      text
    );
  } catch {}
}

function getCurrentOwner() {
  return {
    number: OWNER_CLEAN_NUMBER || getOwnerNumber(),
    jid: OWNER_CLEAN_JID || getOwnerJid(),
    lid: OWNER_LID || getOwnerLid()
  };
}

function refreshOwnerState() {
  try {
    if (OWNER_JID) {
      addOwnerJid(OWNER_JID);
    }

    if (OWNER_LID) {
      addOwnerJid(OWNER_LID);
    }

    if (!OWNER_CLEAN_JID && OWNER_NUMBER) {
      OWNER_CLEAN_JID =
        normalizeJid(OWNER_NUMBER);
    }

    if (!OWNER_CLEAN_NUMBER && OWNER_NUMBER) {
      OWNER_CLEAN_NUMBER =
        normalizePhoneNumber(OWNER_NUMBER);
    }
  } catch {}
}

refreshOwnerState();

// ====== MESSAGE PROCESSING ======

async function processIncomingMessage(msg) {
  try {
    if (shouldIgnoreMessage(msg)) {
      return;
    }

    updateActivity();

    await markMessageRead(msg);

    const remoteJid = getRemoteJid(msg);
    const sender = getMessageSender(msg);
    const text = getMessageText(msg);

    if (!remoteJid) {
      return;
    }

    if (!isCommandAllowed(msg)) {
      return;
    }

    const commandInfo = extractCommand(text);

    if (!commandInfo) {
      return;
    }

    const {
      command,
      args
    } = commandInfo;

    UltraCleanLogger.info(
      `📩 Command received: ${command}`
    );

    if (typeof handleCommand === "function") {
      await handleCommand(
        msg,
        command,
        args
      );
    }
  } catch (error) {
    UltraCleanLogger.error(
      `❌ Message processing error: ${error.message}`
    );
  }
}

async function processMessages(messages) {
  if (!Array.isArray(messages)) {
    return;
  }

  for (const msg of messages) {
    try {
      await processIncomingMessage(msg);
    } catch (error) {
      UltraCleanLogger.error(
        `❌ Failed to process message: ${error.message}`
      );
    }
  }
}

function registerMessageHandler(sock) {
  try {
    if (!sock || !sock.ev) {
      return;
    }

    sock.ev.on(
      "messages.upsert",
      async ({ messages, type }) => {
        try {
          if (
            type !== "notify" &&
            type !== "append"
          ) {
            return;
          }

          await processMessages(messages);
        } catch (error) {
          UltraCleanLogger.error(
            `❌ messages.upsert error: ${error.message}`
          );
        }
      }
    );

    UltraCleanLogger.success(
      "📨 Message handler registered"
    );
  } catch (error) {
    UltraCleanLogger.error(
      `❌ Failed to register message handler: ${error.message}`
    );
  }
}

function registerConnectionHandlers(sock) {
  try {
    if (!sock || !sock.ev) {
      return;
    }

    sock.ev.on(
      "connection.update",
      async update => {
        try {
          const {
            connection,
            lastDisconnect,
            qr
          } = update;

          if (qr) {
            UltraCleanLogger.info(
              "📱 QR code received"
            );
          }

          if (connection === "open") {
            setConnectionState(true);

            UltraCleanLogger.success(
              "✅ WhatsApp connection opened"
            );

            if (!hasSentWelcomeMessage) {
              hasSentWelcomeMessage = true;
            }
          }

          if (connection === "close") {
            setConnectionState(false);

            const statusCode =
              lastDisconnect?.error?.output?.statusCode;

            UltraCleanLogger.warning(
              `⚠️ WhatsApp connection closed${statusCode ? ` (${statusCode})` : ""}`
            );
          }
        } catch (error) {
          UltraCleanLogger.error(
            `❌ connection.update error: ${error.message}`
          );
        }
      }
    );
  } catch (error) {
    UltraCleanLogger.error(
      `❌ Failed to register connection handlers: ${error.message}`
    );
  }
}

// ====== HEALTH / STATUS ======

function createHealthServer() {
  try {
    const port = Number(
      process.env.PORT || 10000
    );

    const server = http.createServer(
      (req, res) => {
        if (
          req.url === "/" ||
          req.url === "/health"
        ) {
          res.writeHead(
            200,
            {
              "Content-Type":
                "application/json"
            }
          );

          res.end(
            JSON.stringify({
              status: "ok",
              bot: "GAAJU-MD ULTRA",
              connected: isConnected,
              uptime: process.uptime()
            })
          );

          return;
        }

        res.writeHead(404);
        res.end("Not Found");
      }
    );

    server.listen(
      port,
      "0.0.0.0",
      () => {
        UltraCleanLogger.info(
          `🌐 Health server running on port ${port}`
        );
      }
    );

    return server;
  } catch (error) {
    UltraCleanLogger.error(
      `❌ Failed to create health server: ${error.message}`
    );

    return null;
  }
}

async function initializeBot() {
  try {
    UltraCleanLogger.info(
      "🚀 Initializing GAAJU-MD ULTRA..."
    );

    refreshOwnerState();

    await DiskManager.start();

    const healthServer =
      createHealthServer();

    if (typeof connectToWhatsApp === "function") {
      await connectToWhatsApp();
    } else {
      UltraCleanLogger.error(
        "❌ connectToWhatsApp() is not available"
      );
    }

    return healthServer;
  } catch (error) {
    UltraCleanLogger.error(
      `❌ Bot initialization failed: ${error.message}`
    );

    throw error;
  }
}

process.on(
  "uncaughtException",
  error => {
    UltraCleanLogger.error(
      `💥 Uncaught exception: ${error.message}`
    );

    try {
      originalConsoleMethods.error(
        error.stack
      );
    } catch {}
  }
);

process.on(
  "unhandledRejection",
  reason => {
    UltraCleanLogger.error(
      `💥 Unhandled rejection: ${reason?.message || reason}`
    );
  }
);

process.on(
  "SIGTERM",
  () => {
    UltraCleanLogger.info(
      "🛑 SIGTERM received"
    );

    clearManagedIntervals();

    try {
      if (SOCKET_INSTANCE) {
        SOCKET_INSTANCE.ws?.close();
      }
    } catch {}

    process.exit(0);
  }
);

process.on(
  "SIGINT",
  () => {
    UltraCleanLogger.info(
      "🛑 SIGINT received"
    );

    clearManagedIntervals();

    try {
      if (SOCKET_INSTANCE) {
        SOCKET_INSTANCE.ws?.close();
      }
    } catch {}

    process.exit(0);
  }
);

initializeBot()
  .then(() => {
    UltraCleanLogger.success(
      "🤖 GAAJU-MD ULTRA is ready"
    );
  })
  .catch(error => {
    UltraCleanLogger.error(
      `❌ Fatal startup error: ${error.message}`
    );

    process.exit(1);
  });

