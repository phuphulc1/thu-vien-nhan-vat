#!/bin/bash
# Thu vien nhan vat - copy nhieu anh 1 lan (macOS)
# Cai 1 lan: mo Terminal, dan lenh
#   curl -fsSL https://phuphulc1.github.io/thu-vien-nhan-vat/tools/mac-install.sh | bash
# Go cai:
#   curl -fsSL https://phuphulc1.github.io/thu-vien-nhan-vat/tools/mac-install.sh | bash -s -- --uninstall
# Tao app nho ~/Applications/CharLibCopy.app nhan link charlib:copy/132,131 tu trang web,
# tai cac avatar ve thu muc tam roi dua DANH SACH FILE vao clipboard (giong Cmd+C file trong Finder)
# -> Cmd+V vao Discord/Zalo/Messenger ra du cac anh. Khong can quyen admin.
set -e
APP="$HOME/Applications/CharLibCopy.app"
LSREG=/System/Library/Frameworks/CoreServices.framework/Frameworks/LaunchServices.framework/Support/lsregister

if [ "$1" = "--uninstall" ]; then
  [ -d "$APP" ] && "$LSREG" -u "$APP" 2>/dev/null || true
  rm -rf "$APP"
  echo "Da go."
  exit 0
fi

TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT

cat > "$TMP/app.applescript" <<'EOF'
on open location theURL
	set js to POSIX path of (path to me) & "Contents/Resources/charlib-copy.js"
	do shell script "/usr/bin/osascript -l JavaScript " & quoted form of js & " " & quoted form of theURL
end open location

on run
	display dialog "Da cai xong. Quay lai trang Thu vien nhan vat, chon nhieu anh -> Copy anh -> Copy tat ca 1 lan." buttons {"OK"} default button 1 with title "Thu vien nhan vat"
end run
EOF

mkdir -p "$HOME/Applications"
rm -rf "$APP"
/usr/bin/osacompile -o "$APP" "$TMP/app.applescript"

cat > "$APP/Contents/Resources/charlib-copy.js" <<'EOF'
// Nhan link charlib:copy/1,2,3 -> tai avatar -> clipboard = danh sach file (nhu Cmd+C trong Finder)
ObjC.import('Foundation');
ObjC.import('AppKit');
function run(argv) {
  const app = Application.currentApplication();
  app.includeStandardAdditions = true;
  const note = t => { try { app.displayNotification(t, { withTitle: 'Thu vien nhan vat' }); } catch (e) {} };
  const BASE = 'https://phuphulc1.github.io/thu-vien-nhan-vat/';
  const get = u => {
    const d = $.NSData.dataWithContentsOfURL($.NSURL.URLWithString(u));
    if (d.isNil()) throw new Error('Khong tai duoc ' + u.replace(BASE, ''));
    return d;
  };
  try {
    const link = decodeURIComponent(String(argv[0] || ''));
    const seen = {}, nos = [];
    link.replace(/^charlib:(\/\/)?(copy\/?)?/i, '').split(/[^0-9]+/).forEach(s => {
      if (s && !seen[s]) { seen[s] = 1; nos.push(parseInt(s, 10)); }
    });
    if (!nos.length) throw new Error('Khong co anh nao');
    if (nos.length > 200) nos.length = 200;

    const json = $.NSString.alloc.initWithDataEncoding(get(BASE + 'data.json'), $.NSUTF8StringEncoding).js;
    const data = JSON.parse(json);

    const fm = $.NSFileManager.defaultManager;
    const root = $.NSTemporaryDirectory().js + 'CharLibCopy/';
    const p2 = n => (n < 10 ? '0' : '') + n;
    const t = new Date();
    const dir = root + t.getFullYear() + p2(t.getMonth() + 1) + p2(t.getDate()) + '_' + p2(t.getHours()) + p2(t.getMinutes()) + p2(t.getSeconds()) + '_' + t.getMilliseconds();
    // don thu muc tam cu hon 1 ngay
    try {
      const old = fm.contentsOfDirectoryAtPathError(root, $());
      if (!old.isNil()) ObjC.deepUnwrap(old).forEach(n => {
        const a = fm.attributesOfItemAtPathError(root + n, $());
        if (!a.isNil() && (Date.now() - a.fileModificationDate.timeIntervalSince1970 * 1000) > 864e5) fm.removeItemAtPathError(root + n, $());
      });
    } catch (e) {}
    fm.createDirectoryAtPathWithIntermediateDirectoriesAttributesError(dir, true, $(), $());

    const urls = $.NSMutableArray.array;
    let n = 0;
    nos.forEach(no => {
      const c = data.find(x => x.no === no);
      if (!c || !c.ap || !/^avt\/[0-9]+\.png$/.test(c.ap)) return;
      const out = dir + '/' + String(c.name).replace(/[\\\/:*?"<>|]/g, '_') + '.png';
      get(BASE + c.ap).writeToFileAtomically(out, true);
      urls.addObject($.NSURL.fileURLWithPath(out));
      n++;
    });
    if (!n) throw new Error('Khong tai duoc anh nao');

    const pb = $.NSPasteboard.generalPasteboard;
    pb.clearContents;
    if (!pb.writeObjects(urls)) throw new Error('Khong ghi duoc clipboard');
    note('Da copy ' + n + ' anh - dan bang Cmd+V');
  } catch (e) {
    note('Loi copy anh: ' + (e && e.message || e));
  }
}
EOF

PL="$APP/Contents/Info.plist"
PB=/usr/libexec/PlistBuddy
$PB -c "Set :CFBundleIdentifier io.github.phuphulc1.charlibcopy" "$PL" 2>/dev/null || $PB -c "Add :CFBundleIdentifier string io.github.phuphulc1.charlibcopy" "$PL"
$PB -c "Set :CFBundleName CharLibCopy" "$PL" 2>/dev/null || $PB -c "Add :CFBundleName string CharLibCopy" "$PL"
$PB -c "Delete :LSUIElement" "$PL" 2>/dev/null || true
$PB -c "Add :LSUIElement bool true" "$PL"
$PB -c "Delete :CFBundleURLTypes" "$PL" 2>/dev/null || true
$PB -c "Add :CFBundleURLTypes array" "$PL"
$PB -c "Add :CFBundleURLTypes:0 dict" "$PL"
$PB -c "Add :CFBundleURLTypes:0:CFBundleURLName string Thu vien nhan vat - Copy anh" "$PL"
$PB -c "Add :CFBundleURLTypes:0:CFBundleURLSchemes array" "$PL"
$PB -c "Add :CFBundleURLTypes:0:CFBundleURLSchemes:0 string charlib" "$PL"

# sua Info.plist lam hong chu ky ad-hoc cua osacompile -> ky lai (Apple Silicon bat buoc)
/usr/bin/codesign --force --deep --sign - "$APP" >/dev/null 2>&1 || true
/usr/bin/xattr -cr "$APP" 2>/dev/null || true
"$LSREG" -f "$APP"

echo ""
echo "Da cai xong. Quay lai trang Thu vien nhan vat, bam 'Da cai xong, copy luon'."
echo "Lan dau Chrome hoi 'Mo CharLibCopy?' -> tick Luon cho phep -> Mo."
