#!/bin/bash
sudo apt-get install -y ffmpeg >/dev/null 2>&1
cd tv-samsung; mkdir -p test/media
ffmpeg -loglevel error -y -f lavfi -i testsrc2=s=1280x720:d=120:r=10 -c:v libvpx -deadline realtime -cpu-used 8 -b:v 400k test/media/sample.webm
bash test/media.sh
MOCK_LOG=/tmp/strumienie.txt MOCK_BAD=4001 MOCK_QUALITY=1 node test/mock-server.mjs >/dev/null 2>&1 & 
MOCK=$!; cd ..
adb root; sleep 3; adb wait-for-device
adb shell settings put global hide_error_dialogs 1; sleep 25
adb install -r app/build/outputs/apk/release/app-release.apk
python3 test-telefon/test.py; R=$?
adb logcat -d -b crash > wyniki/crash.txt
kill $MOCK
exit $R
