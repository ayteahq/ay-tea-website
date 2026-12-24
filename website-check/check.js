(() => {
  const FRAGEN = [
    ["Führt jeder Punkt in deinem Menü auf eine richtige Seite?", "Tippe jeden Menüpunkt einmal an, auch die Unterpunkte.", "Tote Links im Menü", "Den Link im Baukasten auf die richtige Seite setzen oder den Punkt löschen."],
    ["Kannst du deine Telefonnummer antippen und direkt anrufen?", "Probier es auf der Startseite und auf der Kontaktseite.", "Telefonnummer nicht antippbar", "Die Nummer als Link anlegen, mit tel: und der Nummer mit +49 davor."],
    ["Ist deine Startseite ohne WLAN nach etwa drei Sekunden lesbar?", "Schalte das WLAN aus und öffne die Seite in einem privaten Fenster. Dann lädt sie wie beim ersten Besuch.", "Startseite lädt langsam", "Große Bilder und Videos verkleinern. Oft reicht das schon."],
    ["Stimmen Adresse, Telefon und Öffnungszeiten mit Google überein?", "Suche deinen Betrieb bei Google Maps und vergleiche.", "Angaben weichen von Google ab", "Auf der Website und im Google-Profil dieselben Angaben eintragen."],
    ["Kommt eine Anfrage über deine Website wirklich an?", "Schick dir selbst eine über das Formular. Ohne Formular nimmst du die E-Mail-Adresse auf der Seite.", "Anfragen kommen nicht an", "Empfängeradresse prüfen und im Spam-Ordner nachsehen. Danach noch einmal testen."],
    ["Versteht man bei Google sofort, was du machst und wo?", "Suche nach deinem Firmennamen und lies Titel und Text unter deiner Website.", "Google zeigt keinen guten Text", "Für die Startseite einen eigenen Seitentitel und eine Kurzbeschreibung eintragen: Leistung, Ort, Name."],
    ["Öffnet sich deine Seite ohne den Hinweis „Nicht sicher“?", "Der Hinweis steht oben neben der Adresse.", "Browser meldet „Nicht sicher“", "Beim Anbieter der Website das SSL-Zertifikat einschalten. Das ist oft kostenlos."],
    ["Findest du Impressum und Datenschutz von jeder Seite aus?", "Schau ganz unten auf der Startseite und auf zwei Unterseiten.", "Impressum oder Datenschutz schwer zu finden", "Beide Links in die Fußzeile setzen und prüfen, ob Name und Anschrift noch stimmen."],
    ["Hast du auf deine letzten fünf Google-Bewertungen geantwortet?", "Auch auf die guten. Interessenten lesen die Antworten mit.", "Bewertungen ohne Antwort", "Kurz und freundlich antworten, ohne Einzelheiten über den Kunden zu nennen."]
  ];
  const WIRR = [[1, 3, 2, 1], [2, 1, 1, 3], [3, 2, 1, 2], [1, 1, 3, 2], [2, 3, 3, 1], [3, 1, 2, 2], [1, 2, 1, 3], [2, 2, 3, 1], [3, 3, 1, 2]];
  const $ = id => document.getElementById(id);
  const antwort = FRAGEN.map(() => "");
  const erledigt = new Set();
  let jetzt = 0;

  const tasten = FRAGEN.map((f, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.append(kachel(WIRR[i]));
    b.onclick = () => zeige(i, true);
    $("wand").append(b);
    return b;
  });

  const ZAHL = ["", "", "Zwei", "Drei", "Vier", "Fünf", "Sechs", "Sieben", "Acht", "Neun"];
  const WORT = { "": "noch offen", ja: "Ja", nein: "Nein", offen: "Weiß ich nicht" };

  function male() {
    tasten.forEach((b, i) => {
      const gut = antwort[i] === "ja" || erledigt.has(i);
      b.dataset.a = gut ? "ja" : antwort[i];
      b.disabled = !antwort[i] && i !== jetzt;
      b.setAttribute("aria-label", `Frage ${i + 1}: ${erledigt.has(i) ? "erledigt" : WORT[antwort[i]]}`);
      b.querySelectorAll(".viertel").forEach((v, k) => v.style.setProperty("--d", gut ? 0 : WIRR[i][k]));
      if (i === jetzt && !$("karte").hidden) b.setAttribute("aria-current", "step");
      else b.removeAttribute("aria-current");
    });
  }

  function zeige(i, fokus) {
    jetzt = i;
    $("check").classList.remove("fertig", "ganz");
    $("ergebnis").hidden = true;
    $("karte").hidden = false;
    $("zaehler").textContent = `Frage ${i + 1} von ${FRAGEN.length}`;
    $("frage").textContent = FRAGEN[i][0];
    $("hilfe").textContent = FRAGEN[i][1];
    male();
    if (fokus) $("frage").focus({ preventScroll: true });
  }

  function stand() {
    const auf = antwort.map((a, i) => i).filter(i => antwort[i] !== "ja");
    const rest = auf.filter(i => !erledigt.has(i));
    const nein = rest.filter(i => antwort[i] === "nein").length;
    const offen = rest.length - nein;
    if (!rest.length) {
      $("urteil").textContent = auf.length ? "Alles behoben. Die Wand steht." : "Neun von neun. Du brauchst mich gerade nicht.";
      $("satz").textContent = auf.length ? "Schau in ein paar Monaten noch einmal vorbei. Websites altern schneller, als man denkt." : "Deine Website macht einen gepflegten Eindruck. Schau in ein paar Monaten noch einmal nach.";
    } else {
      $("urteil").textContent = rest.length === 1 ? "Eine Kachel sitzt noch schief." : `${ZAHL[rest.length]} Kacheln sitzen noch schief.`;
      const teile = [];
      if (nein) teile.push(nein === 1 ? "Ein Punkt sollte behoben werden." : `${ZAHL[nein]} Punkte sollten behoben werden.`);
      if (offen) teile.push(offen === 1 ? "Ein Punkt ist noch zu prüfen." : `${ZAHL[offen]} Punkte sind noch zu prüfen.`);
      $("satz").textContent = teile.join(" ") + " Hak ab, was erledigt ist.";
    }
    $("post").hidden = $("postsatz").hidden = !rest.length;
    $("check").classList.toggle("ganz", !rest.length);
    const zeilen = rest.map(i => `- ${FRAGEN[i][2]}${antwort[i] === "offen" ? " (weiß ich nicht)" : ""}`);
    const text = `Hallo Mert,\n\nich habe den Website-Check gemacht. Diese Punkte sind offen:\n\n${zeilen.join("\n")}\n\nMeine Website: \nMein Betrieb: \n\nViele Grüße\n`;
    $("post").href = `mailto:info@ay-tea.de?subject=${encodeURIComponent("Website-Check")}&body=${encodeURIComponent(text.replace(/\n/g, "\r\n"))}`;
    male();
  }

  function fertig() {
    $("karte").hidden = true;
    $("ergebnis").hidden = false;
    $("check").classList.add("fertig");
    $("liste").replaceChildren(...antwort.flatMap((a, i) => {
      if (a === "ja") return [];
      const li = document.createElement("li");
      const label = document.createElement("label");
      const box = Object.assign(document.createElement("input"), { type: "checkbox", checked: erledigt.has(i) });
      const titel = Object.assign(document.createElement("strong"), { textContent: FRAGEN[i][2] + (a === "offen" ? "?" : "") });
      const tipp = document.createElement("span");
      if (a === "offen") tipp.append(Object.assign(document.createElement("em"), { textContent: "Noch prüfen. " }), FRAGEN[i][1] + " ");
      tipp.append(FRAGEN[i][3]);
      box.onchange = () => { box.checked ? erledigt.add(i) : erledigt.delete(i); stand(); };
      label.append(box, titel, tipp);
      li.append(label);
      return [li];
    }));
    $("liste").hidden = !$("liste").children.length;
    stand();
    $("urteil").focus({ preventScroll: true });
    const oben = $("check").getBoundingClientRect().top;
    if (oben < 0) $("check").scrollIntoView();
  }

  $("antworten").onclick = e => {
    const a = e.target.closest("button")?.dataset.a;
    if (!a) return;
    antwort[jetzt] = a;
    erledigt.delete(jetzt);
    const naechste = antwort.indexOf("");
    if (naechste < 0) return fertig();
    zeige(naechste, true);
    if ($("antworten").getBoundingClientRect().bottom > innerHeight) $("check").scrollIntoView();
  };

  $("neu").onclick = () => {
    antwort.fill("");
    erledigt.clear();
    zeige(0, true);
  };

  zeige(0);
})();
