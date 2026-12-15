// Outils de sécurité : jetons des joueurs, adresse IP, limites anti-abus, filtre de mots.
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const store = require("./store");

// ---------- Secret du serveur ----------
// En ligne : variable d'environnement APP_SECRET (obligatoire).
// En local : créé tout seul dans .data/secret.txt.
let secret = process.env.APP_SECRET;
if (!secret && !process.env.VERCEL) {
  const f = path.join(process.cwd(), ".data", "secret.txt");
  try { secret = fs.readFileSync(f, "utf8").trim(); } catch {}
  if (!secret) {
    secret = crypto.randomBytes(32).toString("hex");
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, secret);
  }
}
const secretOk = () => !!secret && secret.length >= 32;

// ---------- Sessions ----------
// Après connexion, le joueur reçoit un jeton « <expiration>.<signature> » valable 60 jours.
// Rien à stocker côté serveur, et impossible à fabriquer sans le secret du serveur.
const DUREE_SESSION = 60 * 24 * 3600; // secondes
const signer = (id, exp) => crypto.createHmac("sha256", secret).update("session:" + id + ":" + exp).digest("base64url");

const nouvelId = (prefixe) => prefixe + crypto.randomBytes(9).toString("base64url");

function nouvelleSession(id) {
  const exp = (Math.floor(Date.now() / 1000) + DUREE_SESSION).toString(36);
  return { id, token: exp + "." + signer(id, exp) };
}

function egal(a, b) {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

// Lit "Authorization: Bearer <id>:<exp>.<signature>" et renvoie l'id si la session est valable.
function joueurDe(req) {
  const h = req.headers["authorization"] || "";
  const m = /^Bearer (j_[\w-]{6,30}):([0-9a-z]{4,10})\.([\w-]{40,50})$/.exec(h);
  if (!m || !secretOk()) return null;
  if (parseInt(m[2], 36) * 1000 < Date.now()) return null;
  return egal(signer(m[1], m[2]), m[3]) ? m[1] : null;
}

// ---------- Mots de passe ----------
const SCRYPT = { N: 16384, r: 8, p: 1 };
function hacherMdp(mdp, sel = crypto.randomBytes(16).toString("base64url")) {
  const hash = crypto.scryptSync(String(mdp).normalize("NFC"), sel, 32, SCRYPT).toString("base64url");
  return { sel, hash };
}
function verifierMdp(mdp, sel, hash) {
  return egal(hacherMdp(mdp, sel).hash, hash);
}

// ---------- Adresse IP ----------
function ipDe(req) {
  const xf = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
  const ip = xf || req.headers["x-real-ip"] || (req.socket && req.socket.remoteAddress) || "?";
  return crypto.createHash("sha256").update(String(ip)).digest("hex").slice(0, 16); // on ne garde pas l'IP en clair
}

// ---------- Limites anti-abus ----------
// Renvoie true si on a dépassé `max` actions dans la fenêtre `secondes`.
async function tropDe(cle, max, secondes) {
  try {
    return (await store.hit(cle, secondes)) > max;
  } catch (e) {
    console.error("limite", e);
    return false; // si le compteur tombe en panne, on ne bloque pas le jeu
  }
}

// ---------- Filtre de mots ----------
const normaliser = (t) =>
  String(t || "")
    .toLowerCase()
    .normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/0/g, "o").replace(/[1!|]/g, "i").replace(/3/g, "e").replace(/4|@/g, "a").replace(/5|\$/g, "s").replace(/7/g, "t");

// Mots interdits s'ils apparaissent n'importe où (assez longs pour ne pas créer de faux positifs)
const PARTOUT = [
  "connard", "connasse", "salope", "salaud", "encul", "putain", "pedophil", "pedoporn", "nique ta", "niquetamere",
  "fils de pute", "filsdepute", "batard", "nazi", "hitler", "porno", "pornhub", "xvideo", "nigger", "nigga", "faggot",
  "motherfuck", "bitch", "whore", "retarded", "tapette", "negro", "negre", "bougnoul", "youpin", "sale arabe", "sale noir",
  "sale juif", "suce ma", "sucemoi", "branleu", "pouffiasse", "trouduc", "violer", "kill yourself",
];
// Mots interdits seulement s'ils sont seuls (sinon « habite » contiendrait « bite »…)
const SEULS = [
  "pute", "putes", "bite", "bites", "couille", "couilles", "chatte", "nichon", "nichons", "pd", "fdp", "ntm", "tg", "ta gueule",
  "cul", "zizi", "sexe", "sex", "porn", "fuck", "fucking", "shit", "dick", "cock", "cunt", "pussy", "slut", "fag", "viol",
  "pedo", "merde", "conne", "kys", "mongol", "gogol",
];

function motInterdit(texte) {
  const n = normaliser(texte);
  const colle = n.replace(/[^a-z]/g, "");
  if (PARTOUT.some((m) => n.includes(m) || colle.includes(m.replace(/[^a-z]/g, "")))) return true;
  const mots = n.split(/[^a-z]+/).filter(Boolean);
  const phrase = " " + mots.join(" ") + " ";
  return SEULS.some((m) => phrase.includes(" " + m + " "));
}

module.exports = { secretOk, nouvelId, nouvelleSession, joueurDe, hacherMdp, verifierMdp, ipDe, tropDe, motInterdit, egal };
