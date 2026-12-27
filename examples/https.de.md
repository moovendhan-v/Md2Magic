---
app: md2docs
language: de
---
# So funktioniert HTTPS

HTTPS ist HTTP in einer verschlüsselten Verbindung. Es hält geheim, was du sendest, zeigt, ob es unterwegs verändert wurde, und beweist, mit welcher Website du sprichst.

## Das Problem

Du meldest dich in einem Café irgendwo an. Dein Passwort läuft durch den Router des Cafés, durch seinen Internetanbieter und durch mehrere Netze dahinter. Bei einfachem HTTP kann es jeder davon lesen und die Seite verändern, die zurückkommt.

Verschlüsselung braucht einen Schlüssel, den beide Seiten kennen. Aber du hattest mit dieser Website noch nie zu tun, und alle dazwischen hören mit. Wie einigt man sich da auf ein Geheimnis?

## Das große Bild

@summary: Browser und Server einigen sich in einem Hin und Her auf ein Geheimnis. Danach ist alles verschlüsselt.

```md2arch
direction right
you "Browser | dein Laptop" [icon: desktop]
group net "Das Internet, in dem andere mithören" {
  router "Router im Café" [icon: network]
}
site "shop.example | Webserver" [icon: server]
ca "Zertifizierungsstelle" [icon: aws-certificate]

1. ca -> site : signiert das Zertifikat
2. you -> router : Hallo + halber Schlüssel
3. router -> site
4. site -> you : andere Hälfte + Zertifikat
5. you --> site : ab hier verschlüsselt
```

@note 1: Lange vor deinem Besuch prüft eine Zertifizierungsstelle, ob dieser Name dem Betreiber gehört, und signiert ein Zertifikat dafür.
@note 2: Dein Browser sagt Hallo und schickt seine Hälfte eines Schlüsselaustauschs. Diese Hälfte ist kein Geheimnis.
@note 3: Der Router reicht sie weiter. Er kann das Hallo lesen, aber das hilft niemandem, der mithört.
@note 4: Der Server antwortet mit seiner eigenen Hälfte und seinem Zertifikat. Der Browser prüft die Signatur, und ob der Name stimmt.
@note 5: Beide berechnen jetzt dasselbe Geheimnis, das nie gesendet wurde. Ab hier sieht der Router nur noch Rauschen.

```quiz
Der Router im Café sieht beide Hälften des Schlüsselaustauschs. Warum kann er das Geheimnis nicht berechnen?
- [ ] Die Hälften laufen durch ein anderes Netz
- [x] Jede Seite behält auch einen privaten Teil, der nie gesendet wird
- [ ] Das Zertifikat versteckt die beiden Hälften
> Der Router sieht die Hälften, aber ohne einen der privaten Teile führen sie nicht zum Geheimnis.
```

## Zwei Arten von Schlüsseln

| | Ein gemeinsamer Schlüssel | Ein Schlüsselpaar |
| --- | --- | --- |
| So geht es | Derselbe Schlüssel schließt ab und auf | Was der private Schlüssel signiert, kann der öffentliche prüfen |
| Tempo | Sehr schnell | Langsam |
| Wofür | Alle Daten | Sich auf den gemeinsamen Schlüssel einigen und signieren |

HTTPS nutzt beide: die langsame Art einmal, um sich zu einigen, und die schnelle für alles danach.

```quiz
Warum nutzt HTTPS das Schlüsselpaar nicht für alle Daten?
- [ ] Es wäre nicht geheim
- [ ] Browser können es nicht
- [x] Es ist viel langsamer
> Das Paar braucht man nur, um sich auf einen gemeinsamen Schlüssel zu einigen und zu signieren. Den Rest macht der schnelle gemeinsame Schlüssel.
```

## Sieh selbst nach

```bash
curl -v https://example.com 2>&1 | grep -E "SSL|subject|issuer"
```

`subject` ist der Name, für den das Zertifikat gilt. `issuer` ist, wer es signiert hat.

## Häufige Irrtümer

- **"Das Schloss heißt, die Website ist ehrlich."** Es heißt nur, dass du wirklich mit dem Namen in der Adresszeile sprichst. Auch Betrüger können ein Zertifikat haben.
- **"Niemand sieht, wohin ich gehe."** Das Netz sieht meist noch den Namen der Website, aber nicht die Seite und nicht, was du tippst.
- **Die Prüfung abschalten.** Einstellungen wie `verify=False` lassen die Verschlüsselung an, aber jeder dazwischen kann sich dann als der Server ausgeben.
- **Das Zertifikat ablaufen lassen.** Von dieser Sekunde an lehnen Browser es ab. Erneuere es automatisch.

```quiz
Eine Seite zeigt das Schloss. Was weißt du?
- [ ] Die Firma dahinter ist ehrlich
- [x] Du sprichst wirklich mit dem Namen in der Adresszeile
- [x] Andere unterwegs können nicht lesen, was du sendest
- [ ] Niemand sieht den Namen der Website
> Auch Betrüger können ein Zertifikat haben, und das Netz sieht meist noch den Namen der Website.

Was ginge ohne die Prüfung des Zertifikats schief?
- [ ] Die Verbindung wäre nicht verschlüsselt
- [x] Du könntest mit jemandem dazwischen sprechen statt mit dem Shop
> Verschlüsselt wäre sie trotzdem, aber niemand hätte bewiesen, wer am anderen Ende ist.
```

## Kurz gesagt

```md2slides
# HTTPS in drei Ideen
Geheim, unverändert und wirklich echt

---

## Was es dir gibt

:::cards cols=3
- lock | Geheim | Andere unterwegs sehen nur Rauschen
- shield-check | Unverändert | Ein geändertes Byte fällt auf
- seal-check | Wirklich echt | Das Zertifikat beweist den Namen
:::

---

## Wie sie sich einigen

- Jede Seite schickt eine Hälfte des Schlüsselaustauschs
- Beide berechnen dasselbe Geheimnis
- Das Geheimnis selbst wird nie gesendet

---

## Merk dir

- Das Schloss sagt, wer es ist, nicht ob er ehrlich ist
- Schalte die Prüfung des Zertifikats nie ab
- Erneuere Zertifikate automatisch
```
