import subprocess, re, time, json, html, sys
def adb(*a, **k): return subprocess.run(["adb", *a], capture_output=True, **k)
def sh(c): return adb("shell", c).stdout.decode("utf8", "replace")
log = open("wyniki/log.txt", "w")
def say(*a): print(*a); print(*a, file=log, flush=True)
bad = 0
n = 0
def shot(name):
    global n; n += 1
    open(f"wyniki/{n:02d}-{name}.png", "wb").write(adb("exec-out", "screencap", "-p").stdout)
def nodes():
    for _ in range(6):
        sh("rm -f /sdcard/w.xml; uiautomator dump /sdcard/w.xml")
        x = sh("cat /sdcard/w.xml")
        if "<node" in x:
            out = []
            for m in re.finditer(r"<node[^>]*>", x):
                a = dict(re.findall(r'([\w-]+)="([^"]*)"', m.group(0)))
                t = html.unescape(a.get("text") or a.get("content-desc") or "")
                b = list(map(int, re.findall(r"\d+", a["bounds"])))
                if t: out.append((t, b))
            # okienko „nie odpowiada” systemowego programu emulatora (nie naszej aplikacji) — zamykamy; nasze zgłaszamy
            ts = [t for t, _ in out]
            if any("isn't responding" in t for t in ts):
                say("okienko systemu:", ts); assert not any("MojaTV" in t for t in ts), "MojaTV nie odpowiada"
                b = [b for t, b in out if t == "Close app"][0]; sh(f"input tap {(b[0]+b[2])//2} {(b[1]+b[3])//2}"); time.sleep(3); continue
            return out
        time.sleep(1)
    return []
def texts(): return [t for t, _ in nodes()]
def tap(want, last=False, exact=True):
    for _ in range(8):
        f = [b for t, b in nodes() if (t == want if exact else want in t)]
        if f:
            b = f[-1 if last else 0]; sh(f"input tap {(b[0]+b[2])//2} {(b[1]+b[3])//2}"); time.sleep(1.5); return True
        time.sleep(1)
    check(False, "nie znaleziono do dotknięcia: " + want); return False
def check(ok, what):
    global bad
    say(("ok    " if ok else "BŁĄD  ") + what)
    if not ok: bad += 1; shot("blad"); say("      ekran:", texts()[:60])
def has(*w):
    t = texts()
    for x in w: check(any(x in y for y in t), "widać: " + x)

src = lambda u: json.dumps({"type": "XTREAM", "server": "http://10.0.2.2:8001", "username": u, "password": "demo", "m3uUrl": "", "epgUrl": ""})
live = lambda i, t, u: {"key": f"live:{i}", "kind": "LIVE", "title": t, "url": f"http://10.0.2.2:8001/live/{u}/demo/{i}.ts"}
prefs = {"source": src("demo"),
  "profiles": json.dumps([{"name": "Dom", "config": src("demo")}, {"name": "Sport", "config": src("drugi")}]),
  "favorites": json.dumps([live(4003, "PL - TVP 1 HD", "demo"), live(1000, "Kanał z drugiej", "drugi"), {"key": "radio:abc", "kind": "RADIO", "title": "Radio Ulubione", "url": "http://x/r"}])}
xml = "<?xml version='1.0' encoding='utf-8' standalone='yes' ?><map>" + "".join(f'<string name="{k}">{html.escape(v)}</string>' for k, v in prefs.items()) + "</map>"
open("/tmp/mojatv.xml", "w").write(xml)
D = "/data/data/com.mojatv.app/shared_prefs"
uid = sh("stat -c %u /data/data/com.mojatv.app").strip()
sh(f"mkdir -p {D}"); adb("push", "/tmp/mojatv.xml", D + "/mojatv.xml"); sh(f"chown -R {uid}:{uid} {D}; restorecon -R {D}")
sh("settings put global hide_error_dialogs 1; settings put secure immersive_mode_confirmations confirmed; settings put global window_animation_scale 0; settings put global animator_duration_scale 0; settings put global transition_animation_scale 0; pm grant com.mojatv.app android.permission.POST_NOTIFICATIONS")
sh("am start -n com.mojatv.app/.ui.MainActivity"); time.sleep(12)
shot("start"); has("Dom", "PL - TVP 1", "Radio Ulubione"); check("Kanał z drugiej" not in texts(), "ulubione drugiej playlisty nie mieszają się z pierwszą")

tap("TV", last=True); time.sleep(2); shot("kanaly"); has("PL - TVP 1", "4K", "RAW", "Szukaj we wszystkich")
time.sleep(3); rows = [t for t in texts() if "Wiadomości" in t or "Teleexpress" in t]; say("program przy kanałach:", len(rows), rows[:2]); check(len(rows) >= 5, "program TV przy każdym widocznym kanale"); shot("epg")
tap("PL | HD"); has("Szukaj w: PL | HD", "PL - Bez wersji"); check("RAW" not in texts(), "w kategorii HD tylko jej wersje")
tap("Szukaj w:", exact=False); sh("input text kino"); time.sleep(2); shot("szukaj-kanal"); has("PL - Kino"); check(not any("Bez wersji" in t for t in texts()), "wyszukiwanie zawęża listę")
sh("input keyevent 4"); tap("Wyczyść")
tap("Wszystkie"); tap("PL - TVP 1"); time.sleep(6)
def controls():
    for _ in range(4):
        if any("▾" in t for t in texts()): return
        sh("input tap 500 500"); time.sleep(.7)
controls(); shot("odtwarzacz"); has("4K · 1280×720")
CHIP = [b for t, b in nodes() if "▾" in t][:1] or [[0, 0, 0, 0]]
tap("▾", exact=False); shot("jakosc"); has("Automatycznie", "RAW", "FHD", "SD")
streams = lambda: [l.split("/")[-1].strip() for l in open("/tmp/strumienie.txt") if l.startswith("/")]
tap("HD"); time.sleep(3); say("strumienie:", streams()); check(streams()[-1] == "4003.ts", "wybór HD otwiera strumień HD")
sh("input tap 500 500"); time.sleep(.4); shot("po-zmianie")
# wersja RAW (4001) nie działa: ma sama przejść na FHD (4002)
b = CHIP[0]
for _ in range(4):
    sh(f"input tap 500 500; sleep 0.5; input tap {(b[0]+b[2])//2} {(b[1]+b[3])//2}"); time.sleep(1)
    if "Automatycznie" in texts(): break
tap("RAW"); time.sleep(8); say("strumienie:", streams()); check(streams()[-1] == "4002.ts", "niedziałająca wersja RAW → następna FHD")
sh("input keyevent 4"); time.sleep(1); 
if not any("Szukaj" in t for t in texts()): sh("input keyevent 4"); time.sleep(1)

tap("Filmy"); time.sleep(1); tap("Szukaj we wszystkich filmach"); sh("input text incep"); time.sleep(2); shot("szukaj-film"); has("Incepcja"); check(not any("Film 2 " in t for t in texts()), "filmy zawężone")
sh("input keyevent 4"); time.sleep(1)
tap("Incepcja", exact=False); time.sleep(7); shot("aktorzy"); has("Obsada", "Leonardo DiCaprio", "Tom Holland"); say("pamięć zdjęć:", sh("cat /data/data/com.mojatv.app/shared_prefs/actors2.xml")); tap("Odtwórz", exact=False); time.sleep(6); sh("input tap 500 500"); time.sleep(.6); shot("film")
sh("input keyevent 4"); time.sleep(1.5)
# film w kilku wersjach, 24 napisy
def back_to(w):
    for _ in range(5):
        if any(w in t for t in texts()): return
        sh("input keyevent 4"); time.sleep(1.5)
def bar(w):
    for _ in range(6):
        if any(w in t for t in texts()): return
        sh("input tap 500 600"); time.sleep(.6)
back_to("Szukaj we wszystkich filmach" if any("Szukaj" in t for t in texts()) else "incep"); shot("lista")
tap("Wyczyść"); sh("input text diuna"); time.sleep(2); sh("input keyevent 4"); time.sleep(1); shot("diuny")
tap("PL - Diuna FHD (2021)"); time.sleep(4); shot("wersje"); has("Jakość: FHD")
tap("Jakość: FHD", exact=False); has("4K", "Standard", "SD"); shot("wersje-menu"); tap("✓", exact=False)
tap("Odtwórz", exact=False); time.sleep(7); bar("▾"); shot("film-fhd"); has("FHD · 1920×804")
bar("Dźwięk i napisy"); tap("Dźwięk i napisy"); shot("sciezki"); has("Dźwięk", "Polski", "Angielski", "stereo", "Napisy", "Wyłączone", "Arabski")
for _ in range(3): sh("input swipe 500 1500 500 900 200"); time.sleep(.5)
time.sleep(.5); shot("sciezki-dol"); has("Japoński", "Polski · Dla niesłyszących"); tap("Polski · Dla niesłyszących"); time.sleep(3); shot("napisy-widac")
bar("▾"); tap("▾", exact=False); time.sleep(1.5); shot("jakosc-filmu"); has("4K", "teraz · 1920×804", "1280×534")
tap("Standard"); time.sleep(5); say("strumienie:", streams()[-3:]); check(any("6100.mp4" in x for x in streams()[-4:]), "przełączenie filmu na inną wersję"); bar("▾"); shot("film-inna")
back_to("Jakość:"); shot("po-filmie"); has("Jakość: Standard", "Wznów")
back_to("Szukaj" if False else "diuna"); sh("input keyevent 4"); time.sleep(1.5)
for _ in range(3):
    if "Dom" in texts(): break
    sh("input keyevent 4"); time.sleep(1.5)
tap("Dom"); shot("playlisty"); has("Używana teraz", "Sport", "Dodaj playlistę")
tap("Sport"); time.sleep(8); tap("TV", last=True); time.sleep(2); shot("druga"); has("Sport", "Kanał z drugiej playlisty")
tap("Start"); time.sleep(1); shot("start-druga"); check("PL - TVP 1" not in texts(), "ulubione osobno dla playlist"); has("Radio Ulubione")
tap("Ustawienia"); time.sleep(1); shot("ustawienia"); sh("input swipe 500 1800 500 700 400"); time.sleep(1); shot("ustawienia-2"); has("Najwyższa dostępna", "Łącz wersje")
# edycja nazwy
sh("input keyevent 4"); time.sleep(1); tap("Sport"); tap("Edytuj playlistę", last=True); shot("edycja"); sh("input keyevent 123"); sh("input text 2"); tap("Zapisz"); check(any("2" in t and "Sport" in t for t in texts()), "zmiana nazwy playlisty")
check("FATAL" not in adb("logcat", "-d", "-b", "crash").stdout.decode("utf8", "replace"), "brak awarii aplikacji")
say("BŁĘDY:", bad); sys.exit(1 if bad else 0)
