const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {execFileSync} = require('node:child_process');
const {version} = require('../package.json');

const keyDir = path.join(require('node:os').homedir(), '.hourforge-release');
const keyPath = path.join(keyDir, 'updates.dpapi');
const publicPath = path.join(__dirname, '../src/main/update-key.pem');
function dpapi(bytes, operation) {
  const command = `
    Add-Type -AssemblyName System.Security
    $data = [Convert]::FromBase64String([Console]::In.ReadToEnd())
    [Convert]::ToBase64String([Security.Cryptography.ProtectedData]::${operation}($data, $null, 'CurrentUser'))
  `;
  return Buffer.from(execFileSync('powershell.exe', ['-NoProfile','-NonInteractive','-Command',command],
    {input:bytes.toString('base64'), windowsHide:true, encoding:'utf8'}).trim(), 'base64');
}
if (process.argv.includes('--init')) {
  if (fs.existsSync(keyPath) || fs.existsSync(publicPath)) throw Error('Signing identity already exists');
  const {privateKey, publicKey} = crypto.generateKeyPairSync('ed25519');
  fs.mkdirSync(keyDir, {recursive:true});
  fs.writeFileSync(keyPath, dpapi(privateKey.export({type:'pkcs8',format:'der'}),'Protect'),{flag:'wx'});
  fs.writeFileSync(publicPath, publicKey.export({type:'spki',format:'pem'}),{flag:'wx'});
  process.exit(0);
}
if (!fs.existsSync(keyPath)) {
  console.warn('Local build only. No release signing key. Do not publish this update feed.');
  process.exit(0);
}
const key = crypto.createPrivateKey({key:dpapi(fs.readFileSync(keyPath),'Unprotect'),format:'der',type:'pkcs8'});
const url = 'HourForge-Setup-' + version + '.exe';
const installer = fs.readFileSync(path.join('release',url));
const sha512 = crypto.createHash('sha512').update(installer).digest('base64');
const size = installer.length;
const payload = Buffer.from(JSON.stringify([version,url,size,sha512]));
const signature = crypto.sign(null,payload,key);
if (!crypto.verify(null,payload,fs.readFileSync(publicPath),signature)) throw Error('Signing identity mismatch');
const manifest = {version,files:[{url,sha512,size}],path:url,sha512,releaseDate:new Date().toISOString(),signature:signature.toString('base64')};
// JSON is valid YAML, including for electron-updater's js-yaml parser.
fs.writeFileSync('release/latest.yml',JSON.stringify(manifest,null,2)+'\n');
fs.writeFileSync('release/SHA256SUMS.txt',crypto.createHash('sha256').update(installer).digest('hex')+' *'+url+'\n');
console.log('Verified signed update manifest for', version);
