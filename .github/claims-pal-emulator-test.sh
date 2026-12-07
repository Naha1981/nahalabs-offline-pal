#!/usr/bin/env bash
# Real-user test on an Android emulator: install, go offline, first launch setup, chat with the Claims Leakage Pal.
set -u
mkdir -p evidence
APK=$(ls apk/*.apk | head -1)
PKG=com.pocketpalai
adb wait-for-device
adb shell input keyevent 82 || true
snap() { adb exec-out screencap -p > "evidence/$1.png"; adb shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1; adb pull /sdcard/u.xml "evidence/$1.xml" >/dev/null 2>&1; }
echo "== install"; ls -l "$APK"
adb install -r "$APK" 2>&1 | tee evidence/install.txt
echo "== go offline"
adb shell cmd connectivity airplane-mode enable || adb shell settings put global airplane_mode_on 1
adb shell svc wifi disable || true; adb shell svc data disable || true
sleep 3
adb shell "ping -c 1 -W 2 8.8.8.8" 2>&1 | tee evidence/offline-ping.txt || true
echo "== launch"
adb shell monkey -p $PKG -c android.intent.category.LAUNCHER 1 >/dev/null 2>&1
sleep 8; snap 01-launch
# wait for first-launch setup (model copy) to finish: setup screen text disappears
for i in $(seq 1 60); do
  sleep 5; snap 02-wait
  if ! grep -q "Installing the offline AI model\|Adding the\|Starting up" evidence/02-wait.xml; then echo "setup finished after $((i*5))s"; break; fi
done
cp evidence/02-wait.png evidence/03-after-setup.png
adb shell "run-as $PKG ls -l files/models/local" 2>&1 | tee evidence/model-on-device.txt || adb shell "ls -l /data/data/$PKG/files/models/local" 2>&1 | tee -a evidence/model-on-device.txt || true
sleep 5; snap 04-home
grep -o 'text="[^"]*"' evidence/04-home.xml | head -40 | tee evidence/04-texts.txt
echo "== try to send a prompt"
# tap suggested chip if present, else type in the input
python3 - <<'PY'
import re,subprocess,sys
x=open('evidence/04-home.xml',encoding='utf8').read()
def center(b):
    m=re.match(r'\[(\d+),(\d+)\]\[(\d+),(\d+)\]',b); a=list(map(int,m.groups())); return (a[0]+a[2])//2,(a[1]+a[3])//2
nodes=re.findall(r'<node[^>]*text="([^"]*)"[^>]*bounds="([^"]*)"',x)
for t,b in nodes:
    if t.startswith('What should I verify before paying'):
        cx,cy=center(b); subprocess.run(['adb','shell','input','tap',str(cx),str(cy)]); print('tapped chip',cx,cy); sys.exit(0)
print('chip not found')
PY
for i in $(seq 1 40); do sleep 6; snap 05-chat; if grep -qi "verify" evidence/05-chat.xml && [ $i -gt 3 ]; then :; fi; done
snap 06-final
grep -o 'text="[^"]*"' evidence/06-final.xml | head -60 | tee evidence/06-texts.txt
adb logcat -d -s ReactNativeJS:V 2>/dev/null | tail -80 > evidence/rnjs-log.txt
exit 0
