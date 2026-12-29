## Befehle für das Terminal

| Befehl                 | Was er tut                                                           |
| ---------------------- | -------------------------------------------------------------------- |
| `werkright login`      | verbindet den Agent mit deinem Konto                                 |
| `werkright logout`     | vergisst den Schlüssel auf diesem Computer                           |
| `werkright status`     | zeigt die Version und was fehlt                                      |
| `werkright daily`      | zeigt den letzten täglichen Lauf                                     |
| `werkright reports on` | meldet Fehler bei Formularen ohne Rückfrage, `off` beendet das       |
| `werkright mcp`        | der Server, den dein Assistent startet, du brauchst ihn selbst nicht |

## Was dein Assistent benutzen kann

Du musst diese Namen nicht kennen, sag einfach, was du willst. Sie helfen dir, wenn dein Assistent fragt, welche Werkzeuge er benutzen darf.

| Werkzeug                                                                                                  | Was es tut                                                                         |
| --------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `job_search`, `job_get`                                                                                   | Jobs suchen und Anzeigen lesen                                                     |
| `job_questions`                                                                                           | lesen, was ein Bewerbungsformular fragt                                            |
| `job_apply`                                                                                               | ein Formular ausfüllen und nach deiner Freigabe senden                             |
| `run_result`                                                                                              | nachsehen, wie ein Lauf ausging, der auf dich gewartet hat                         |
| `site_sign_in`, `site_signed_in`                                                                          | du meldest dich selbst bei einer Jobseite an                                       |
| `site_sign_up_questions`, `site_sign_up`                                                                  | ein neues Konto auf einer Jobseite vorbereiten, du schließt es ab                  |
| `site_profile`, `site_update_profile`                                                                     | dein Profil dort lesen und ändern, was du freigibst                                |
| `applications_list`, `application_get`, `application_save`, `application_add_events`, `applications_sync` | deine Bewerbungsliste                                                              |
| `daily_start`, `daily_done`, `daily_decide`, `daily_profile`                                              | der [tägliche Lauf](help:daily-run)                                                |
| `document_pdf`                                                                                            | aus Lebenslauf oder Anschreiben auf deinem Computer ein PDF machen                 |
| `guide`                                                                                                   | Regeln für Abgleich, Lebenslauf und Anschreiben                                    |
| `plan_status`, `plan_subscribe`, `plan_cancel`                                                            | dein Tarif                                                                         |
| `next_steps`                                                                                              | zeigen, was offen ist: Entwürfe, Nachfragen, neue Jobs deiner gespeicherten Suchen |
| `report_problem`                                                                                          | dir einen Bericht zu einem gescheiterten Formular anbieten                         |
| `suggest_improvement`                                                                                     | dir anbieten, uns eine Idee zu schicken, du liest den Text vorher                  |
| `account_sign_in`, `status`                                                                               | den Agent verbinden und prüfen                                                     |

Nur `job_apply`, `site_sign_up` und `site_update_profile` können etwas an eine andere Website senden, und jedes davon braucht dich.

## Updates

Dein Paketmanager aktualisiert den Agent. Unter Debian, Ubuntu und Fedora bringt das Paket unsere Quelle mit, neue Versionen kommen also mit `apt upgrade` oder `dnf upgrade`. Für Claude Desktop lädst du die neue Datei herunter und öffnest sie.

Einmal am Tag sieht der Agent nach der Nummer der neuesten Version. `werkright status` und die Seite zum Bestätigen sagen dann, wie du aktualisierst. Mit der Umgebungsvariable `WERKRIGHT_NO_UPDATE_CHECK=1` schaltest du das ab.

## Grenzen

- Immer nur eine Bewerbung gleichzeitig.
- Kostenlos zwei Bewerbungen innerhalb von 24 Stunden, mit [Pro](/pricing) unbegrenzt.
- Formulare von 10 verschiedenen Jobs innerhalb von 24 Stunden im kostenlosen Tarif, von 100 mit Pro. Dasselbe Formular noch einmal zu öffnen zählt nicht. So kann kein Programm unsere Anleitungen massenhaft kopieren.
- 1.000 gelesene Jobs innerhalb von 24 Stunden, am ersten Tag eines Kontos 300. Eine Anzeige zählt einmal, eine Suche einmal je 20 Jobs, die sie durchgeht.
- Was verbraucht ist und wann es weitergeht, steht in deinen [Einstellungen](/settings) unter Tarif. Du kannst auch deinen Assistenten fragen.
- Eine Freigabeseite wartet 15 Minuten auf dich.
- Eine zweite Bewerbung auf denselben Job wird abgelehnt, außer du verlangst sie.

## Versionen

Was sich mit jeder Version geändert hat, steht auf [GitHub](https://github.com/werkright/werkright-agent/releases).
