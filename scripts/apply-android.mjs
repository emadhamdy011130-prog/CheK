// Applies CheK's Android customizations (permissions, brand colors, icons, splash, release signing)
// to an existing Capacitor-generated ./android project, then regenerates launcher icons and splash screens.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const root = path.resolve(import.meta.dirname, '..');
const android = path.join(root, 'android');
const tpl = path.join(root, 'android-template');

if (!fs.existsSync(android)) {
  console.error('android/ not found. Run: npx cap add android');
  process.exit(1);
}

function copy(src, dest) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
  console.log('updated', path.relative(root, dest));
}

copy(path.join(tpl, 'AndroidManifest.xml'), path.join(android, 'app/src/main/AndroidManifest.xml'));
copy(path.join(tpl, 'colors.xml'), path.join(android, 'app/src/main/res/values/colors.xml'));
copy(path.join(tpl, 'app-build.gradle'), path.join(android, 'app/build.gradle'));

// Capacitor's default launcher foreground XML and background color conflict with the generated PNG icons.
for (const f of [
  path.join(android, 'app/src/main/res/values/ic_launcher_background.xml'),
  path.join(android, 'app/src/main/res/drawable-v24/ic_launcher_foreground.xml'),
]) {
  if (fs.existsSync(f)) {
    fs.rmSync(f);
    console.log('removed', path.relative(root, f));
  }
}

execFileSync(process.execPath, [path.join(root, 'scripts/icons.mjs')], { stdio: 'inherit' });
console.log('android project is ready.');
