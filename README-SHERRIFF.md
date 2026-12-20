# Sherriff Story Studio – 3D edition

Diese überarbeitete Version ersetzt die frühere Canvas-Diashow durch eine echte, animierte 3D-Szenenansicht mit Three.js. Sie orientiert sich an den breit erkennbaren Merkmalen der bereitgestellten Referenzen: blockige Roblox-inspirierte Figuren, Spielwelt-Umgebungen, Hochkantbild, filmische Perspektivwechsel und große englische Untertitel. Figuren, Szenen und Geschichten sind eigenständig; fremde Videos, Skripte, Stimmen und Musik werden nicht kopiert.

## Starten

1. ZIP entpacken.
2. Einen aktuellen Chrome- oder Edge-Browser verwenden.
3. Im entpackten Ordner einen lokalen Webserver starten, z. B. unter Windows in PowerShell:
   `py -m http.server 8000`
4. Im Browser `http://localhost:8000` öffnen.
5. Eine Story auswählen oder den englischen Text anpassen.
6. Eine englische Erzähler-Audiodatei (MP3/WAV/M4A/OGG) hochladen.
7. Vorschau ansehen und „Generate 3D Story Video“ starten.
8. Die fertige WebM-Datei herunterladen.

Internetverbindung ist nötig, weil Three.js als Modul von jsDelivr geladen wird.

## Was diese Ausgabe tatsächlich macht

- Rendert 3D-Umgebungen und blockige Figuren mit Three.js.
- Animiert Figuren und wechselt zwischen sechs Story-Szenen und Kameraeinstellungen.
- Zeigt englische Story-Untertitel und exportiert ein vertikales Video (1080 × 1920, 30 fps) als WebM.
- Mischt eine vom Nutzer hochgeladene englische Sprachaufnahme in die Videodatei und kann einen einfachen synthetischen Ambient-Ton ergänzen.
- Enthält vier eigene englische Beispielgeschichten.

## Grenzen

- Die englische Erzählerstimme wird nicht automatisch von einem Cloud-TTS-Dienst erzeugt. Für ein Video mit Sprache muss eine eigene oder lizenzierte Sprachaufnahme hochgeladen werden. Browser-Sprachausgabe lässt sich nicht in allen Browsern zuverlässig in eine Videodatei aufnehmen.
- Die Figuren und Welten sind prozedural erstellte Roblox-inspirierte 3D-Modelle, keine originalen Roblox-Spielassets und kein vollständiger Roblox-Game-Export.
- Die Szenen sind automatisch aus den Story-Abschnitten zusammengestellt; es gibt noch keine KI-generierte individuelle Animation für jede einzelne Textzeile.
- Die Aufnahme läuft lokal im geöffneten Browser. Es gibt keinen 24/7-Cloudbetrieb, keine YouTube-/Instagram-OAuth-Anmeldung, keine automatische Veröffentlichung und keine Kanal-Analytics.
- Export ist WebM. Für MP4-Konvertierung kann nachträglich ein Videokonverter verwendet werden.

## Konten

- YouTube: https://www.youtube.com/@SherriffCutalexspielttvClipps
- Instagram: https://www.instagram.com/sherriffcut/
