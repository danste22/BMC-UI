import { type OptionalTranslations } from "@/locale/en";

const translations = {
  navigation: {
    network: "Netzwerk",
    security: "Sicherheit",
    nodes: "Knoten",
    powerControl: "Leistungssteuerung",
    console: "Konsole",
    flashNode: "Knoten flashen",
    // The sidebar's three headings.
    sectionOther: "Andere",
    docs: "Dokumentation",
    cooling: "Kühlung",
    maintenance: "Wartung",
  },
  userNav: {
    language: "Sprache",
    theme: "Thema",
    themeLight: "Hell",
    themeDark: "Dunkel",
    logout: "Abmelden",
  },
  login: {
    header: "Einloggen",
    username: "Benutzername",
    password: "Passwort",
    remember: "Angemeldet bleiben",
    submit: "Einloggen",
    passwordChanged:
      "Passwort geändert. Bitte mit dem neuen Passwort einloggen.",
    errorCredentials: "Ungültiger Benutzername oder Passwort",
    errorUnknown:
      "Ein Fehler ist aufgetreten. Bitte versuchen Sie es später erneut.",
  },
  // factoryPassword: English here too, and for the same reason as
  // `access` above. This is the page that tells somebody their board is
  // open to anyone who can reach it; a guessed translation of that is
  // worse than a sentence they can look up.
  // access: deliberately English until someone who speaks this language
  // reviews it. These strings decide who can log in to hardware, and a
  // guessed translation of "stop trusting any proxy" is worse than a
  // sentence the reader can look up.
  // The Dashboard (Overview) page.
  dashboard: {
    unnamed: "Kein Name",
    stateOn: "An",
    stateOff: "Aus",
    poweredOnAgo: "Vor {{duration}} eingeschaltet",
    offSinceUnknown: "Aus seit: nicht gemeldet",
    attnUpdate: "Firmware {{version}} ist verfügbar",
  },
  info: {
    fanAboveTrip: "über {{celsius}} °C",
    bmcStorage: "BMC-Speicher",
    ariaStorageUtilization: "Speicherauslastung",
    backupButton: "Benutzerdaten sichern",
    fanControl: "Lüftersteuerung",
    rebootButton: "Neustarten",
    reloadDaemonButton: "Daemon neu laden",
    rebootModalTitle: "Möchten Sie neu starten?",
    backupSuccess: "Sicherungsdatei erfolgreich heruntergeladen.",
    backupFailed: "Sicherung der Benutzerdaten fehlgeschlagen.",
    rebootSuccess: "Das BMC wird neu gestartet...",
    rebootFailed: "Neustart des BMC fehlgeschlagen",
    reloadDaemonSuccess: "Der BMC-Daemon wird neu geladen...",
    reloadDaemonFailed: "Neuladen des BMC-Daemons fehlgeschlagen",
    thermalAbsent: "nicht erkannt",
    thermalUnavailable: "Dieser BMC-Daemon meldet keine Board-Temperatur.",
    thermalNoSensors:
      "Dieses Board meldet keinen Temperatursensor, es gibt also keine Temperatur zu lesen.",
    thermalNoSensorsFan:
      "Der Lüfter läuft mit dem zuletzt gesetzten Wert, ohne dass etwas geregelt wird.",
    fanNone:
      "Dieses Board meldet keinen Lüfter, den es steuern kann. Ein Lüfter an einem 2-poligen Anschluss bekommt konstant 12 V: Er läuft mit voller Drehzahl, und der BMC kann ihn nicht sehen.",
    fanAutomatic: "automatisch",
    fanStep: "{{cur}} von {{max}}",
    fanStepLabel: "Stufe {{cur}} von {{max}}",
    fanGovernorNote:
      "Der Kernel regelt diesen Lüfter anhand der Board-Temperatur. Dieser Daemon kann ihn nicht anhalten, daher wird eine Einstellung hier bei der nächsten Abfrage des Reglers wenige Sekunden später wieder aufgehoben.",
    fanHeld: "Regler angehalten",
    fanModeAutomatic: "Automatisch",
    fanModeManual: "Manuell",
    fanNotApplied: "Die Lüftereinstellung wurde nicht übernommen",
    fanTrips: "Lüfter schaltet hoch bei",
    thermalTrips: "Temperaturschwellen",
    tripCritical: "{{celsius}} °C",
    fanOverrideOff:
      "Den Lüfter auf einer gewählten Stufe halten, statt ihn vom Board regeln zu lassen.",
    fanOverrideOn:
      "Der Regler ist angehalten. Dieser Lüfter hält die hier gesetzte Stufe, bis Übersteuern ausgeschaltet wird oder das Board neu startet.",
    fanOverrideCeiling:
      "Übersteigt das Board {{celsius}} °C, gibt der Daemon den Lüfter von sich aus wieder frei.",
    ariaFanOverride: "Regler für Lüfter {{device}} anhalten",
    fanReverted:
      "Das Board hat {{device}} auf {{cur}} von {{max}} zurückgesetzt, nachdem es auf {{requested}} gestellt wurde.",
    ariaFanStep: "Kühlstufe des Lüfters {{device}}",
    boardInfo: "Board-Info",
    boardIp: "IP-Adresse",
    healthUptime: "Laufzeit",
    healthLoad: "Last",
    healthMemory: "Arbeitsspeicher",
    healthTemperatureTerm: "Temperatur",
    healthNandFree: "{{available}} von {{total}} Löschblöcken frei",
    healthNandFreeBytes: "{{size}} frei",
    healthNandBad: "{{blocks}} defekt",
    healthClock: "Uhr",
    healthClockSynced: "synchronisiert",
    healthClockNotSynced: "nicht synchronisiert",
    healthClockUnknown: "Synchronisationsstatus unbekannt",
    healthAbsent: "nicht erkannt",
    healthUnavailable: "Dieser BMC-Daemon meldet keinen Board-Zustand.",
    ariaMemoryUtilization: "Speicherauslastung des Arbeitsspeichers",
    fanDuty: "{{value}} % Tastgrad",
    fanDutyNote:
      "Die Leistung ist der Anteil, mit dem der Lüfter läuft, aus der Stufentabelle des Boards. Ein Board ohne Tabelle zeigt stattdessen die Stufe.",
  },
  network: {
    networkInterfaces: "Netzwerkschnittstellen",
    interface: "Schnittstelle",
    ipAddress: "IP-Adresse",
    macAddress: "MAC-Adresse",
    resetSwitchButton: "Switch-Chip zurücksetzen",
    resetSwitchConfirm:
      "Das setzt den integrierten Switch-Chip zurück, nicht die Adresse des BMC. Jeder Port fällt kurz aus: die Rechenmodule verlieren einige Sekunden lang die Verbindung, der BMC womöglich auch.",
    resetNetworkSuccess: "Netzwerk erfolgreich zurückgesetzt.",
    switchPortUp: "verbunden",
    switchPortDown: "getrennt",
    switchPortAbsent: "nicht erkannt",
    switchPortDuplexHalf: "Halbduplex",
    switchNotProbed: "Switch-Ports nicht erkannt",
    switchNotProbedDescription:
      "Der Switch-Treiber des BMC hat die unten markierten Ports nicht erkannt. Ein Compute-Modul hinter einem nicht erkannten Node-Port hat überhaupt kein Netzwerk, während das BMC selbst erreichbar bleibt, sodass nichts anderes auf dieser Seite falsch aussieht.",
    switchNoPorts:
      "Das BMC hat überhaupt keine Switch-Ports gemeldet. Der Switch-Treiber läuft nicht, wodurch jedes Compute-Modul vom Netzwerk getrennt ist, während das BMC selbst erreichbar bleibt.",
    switchPortsUnavailable:
      "Dieser BMC-Daemon meldet keinen Status der Switch-Ports.",
  },
  nodes: {
    powerOnTimeTerm: "Einschaltzeit",
    flashNode: "Flashen…",
    restartButton: "Neu starten",
    openConsole: "Konsole öffnen",
    moreActions: "Weitere Aktionen",
    editButton: "Bearbeiten",
    saveButton: "Speichern",
    ariaNodePowerToggle: "Stromversorgung von Knoten {{nodeId}} umschalten",
    node: "Knoten {{nodeId}}",
    module: "Modul {{moduleId}}",
    nodeName: "Knotenname",
    moduleName: "Modulname",
    consoleSpeed: "Konsolengeschwindigkeit",
    baudValue: "{{baud}} Baud",
    baudDefault: "Standard",
    consoleSpeedHint:
      "Die Geschwindigkeit der seriellen Schnittstelle dieses Knotens. Sie muss zu dem passen, was das System des Moduls verwendet.",
    powerManagement: "Stromverwaltung",
    nodeOn: "Knoten {{nodeId}} wurde eingeschaltet.",
    nodeOff: "Knoten {{nodeId}} wurde ausgeschaltet.",
    nodeRestarted: "Knoten {{nodeId}} wurde neu gestartet.",
    pmError: "Fehler beim Ändern des Knotenstatus.",
    powerFailed: "Die Stromversorgung des Knotens wurde nicht geändert",
    saveFailed: "Die Knotenangaben wurden nicht gespeichert",
    persistSuccess: "Knoteninformationen gespeichert.",
    powerOffConfirmTitle: "Knoten {{nodeId}} ausschalten?",
    powerOnConfirmTitle: "Knoten {{nodeId}} einschalten?",
    resetConfirmTitle: "Knoten {{nodeId}} zurücksetzen?",
    powerOffConfirmDescription:
      "Dies wird Knoten {{nodeId}} herunterfahren. Alle laufenden Prozesse werden beendet.",
    powerOnConfirmDescription: "Dies wird Knoten {{nodeId}} starten.",
    resetConfirmDescription:
      "Dies wird Knoten {{nodeId}} zwangsweise neu starten. Nicht gespeicherte Daten gehen verloren.",
    dontAskAgain: "Bei Knotenstromoperationen nicht mehr nachfragen",
    powerOnFor: "eingeschaltet vor {{duration}}",
    powerOff: "ausgeschaltet",
    powerOnUnreadable: "Einschaltzeit nicht lesbar",
    linkUp: "Verbindung aktiv",
    linkDown: "keine Verbindung",
    linkAbsent: "Switch-Port nicht erkannt",
    usbBootArmed: "für USB-Boot scharf geschaltet — bootet nicht von der eMMC",
    usbBootArmedNote:
      "Der USB-Boot-Pin dieses Moduls ist aktiv, daher bleibt es beim nächsten Neustart stumm; setze seine USB-Route auf Gerät, um das aufzuheben.",
    powerOnTimeNote:
      "Die Einschaltzeit ist ein Zeitstempel, den das BMC beim Einschalten eines Knotens schreibt, keine Abfrage des laufenden Moduls, und sie wird gegen die Uhr dieses Browsers gemessen.",
  },
  connection: {
    rebooting:
      "Das Board startet neu. Das dauert normalerweise etwa {{expected}} Sekunden; bisher {{elapsed}}. Die Seite kehrt von selbst zurück.",
    rebootingOverdue:
      "Das Board startet nach {{elapsed}} Sekunden immer noch neu, länger als üblich. Es wird weiter gewartet; die Seite kehrt von selbst zurück, sobald es antwortet.",
    lost: "Das Board antwortet seit {{elapsed}} Sekunden nicht mehr, und nichts hier hat es dazu aufgefordert. Die Seite versucht es weiter und kehrt von selbst zurück.",
    cameBack: "Das Board war nach {{seconds}} Sekunden wieder da.",
  },
  rebootNodes: {
    modalKeep:
      "Der BMC startet neu. Die Knoten laufen weiter, verlieren aber für etwa eine halbe Minute ihr Netzwerk. Diese Oberfläche, die API und die Konsolen sind ebenso lange weg.",
    modal24:
      "Der BMC startet neu. Die Knoten verlieren für etwa eine halbe Minute ihr Netzwerk; diese Oberfläche, die API und die Konsolen sind ebenso lange weg. Mit Firmware v2.65.0 oder neuer behalten die Knoten normalerweise ihren Strom, sicher ist das bei einem Turing Pi 2 v2.4 aber nicht. Fahren Sie sie vorher herunter, wenn ein Stromausfall Schaden anrichten würde.",
    modalUnknown:
      "Der BMC startet neu. Die Knoten verlieren für etwa eine halbe Minute ihr Netzwerk; diese Oberfläche, die API und die Konsolen sind ebenso lange weg. Bei einem Turing Pi 2 v2.5 behalten die Knoten ihren Strom. Bei einem v2.4 ist das nicht sicher; fahren Sie sie daher vorher herunter, wenn ein Stromausfall Schaden anrichten würde.",
    noteKeep:
      "Während eines BMC-Neustarts laufen die Knoten weiter, verlieren aber für etwa eine halbe Minute ihr Netzwerk.",
    note24:
      "Bei einem BMC-Neustart verlieren die Knoten für etwa eine halbe Minute ihr Netzwerk. Mit Firmware v2.65.0 oder neuer behalten sie normalerweise ihren Strom, sicher ist das bei einem Turing Pi 2 v2.4 aber nicht; fahren Sie sie vorher herunter, wenn ein Stromausfall Schaden anrichten würde.",
    noteUnknown:
      "Bei einem BMC-Neustart verlieren die Knoten für etwa eine halbe Minute ihr Netzwerk. Bei einem Turing Pi 2 v2.5 behalten sie ihren Strom; bei einem v2.4 ist das nicht sicher, fahren Sie sie daher vorher herunter, wenn ein Stromausfall Schaden anrichten würde.",
    upgradeKeep:
      "Der BMC startet neu und bootet das bereitgestellte Image. Die Knoten laufen weiter, verlieren aber für etwa eine halbe Minute ihr Netzwerk. Kommt das neue Image nicht sauber hoch, bootet das Board zurück auf das jetzige.",
    upgrade24:
      "Der BMC startet neu und bootet das bereitgestellte Image. Die Knoten verlieren für etwa eine halbe Minute ihr Netzwerk. Mit Firmware v2.65.0 oder neuer behalten sie normalerweise ihren Strom, sicher ist das bei einem Turing Pi 2 v2.4 aber nicht. Fahren Sie sie vorher herunter, wenn ein Stromausfall Schaden anrichten würde. Kommt das neue Image nicht sauber hoch, bootet das Board zurück auf das jetzige.",
    upgradeUnknown:
      "Der BMC startet neu und bootet das bereitgestellte Image. Die Knoten verlieren für etwa eine halbe Minute ihr Netzwerk. Bei einem Turing Pi 2 v2.5 behalten sie ihren Strom. Bei einem v2.4 ist das nicht sicher; fahren Sie sie daher vorher herunter, wenn ein Stromausfall Schaden anrichten würde. Kommt das neue Image nicht sauber hoch, bootet das Board zurück auf das jetzige.",
  },
  storage: {
    unmounted:
      "Der Einstellungsspeicher konnte nicht eingebunden werden. Das Board läuft mit Werkseinstellungen, und nichts, was Sie ändern – auch das Passwort nicht –, übersteht einen Neustart.",
    keyhold:
      "Beim Einschalten wurde der abgesicherte Modus angefordert (KEY1). Gespeicherte Einstellungen werden nicht geladen; starten Sie neu, ohne KEY1 zu halten, um sie zu verwenden.",
    knownFaults: "Bekannte Fehler und was sie bedeuten",
    rebootFirst:
      "Ein einfacher Neustart kann genügen, wenn der Fehler nur vorübergehend war; versuchen Sie ihn zuerst. Wenn die Meldung wiederkommt, reparieren Sie den Speicher.",
    repairButton: "Einstellungsspeicher reparieren",
    rebooting: "Neustart …",
    repairTitle: "Gespeicherte Einstellungen löschen und Speicher reparieren?",
    repairRemoves:
      "Dabei wird das Einstellungsvolume entfernt, das nicht eingebunden werden konnte, und der BMC neu gestartet. Das Board startet mit Werkseinstellungen (Passwort turing).",
    repairErases:
      "Die auf diesem Volume gespeicherten Einstellungen – Netzwerkkonfiguration, Zertifikate, Knotennamen und Anwendungsdaten – werden unwiderruflich gelöscht und lassen sich nicht wiederherstellen. Sie werden jetzt nicht geladen, sind aber noch vorhanden, bis Sie das tun.",
    repairTryReboot:
      "Das Einbinden ist vielleicht nur dieses eine Mal fehlgeschlagen; versuchen Sie daher zuerst einen einfachen Neustart. Reparieren Sie nur, wenn die Meldung wiederkommt.",
    repairStarted:
      "Das Einstellungsvolume wird entfernt, und das Board startet neu.",
    repairFailed: "Der Einstellungsspeicher konnte nicht repariert werden",
  },
  addressCard: {
    title: "IP-Adresse",
    mode: "Adressmodus",
    static: "Statisch",
    addressLabel: "Adresse / Präfix",
    dnsLabel: "Resolver, durch Komma getrennt",
    searchLabel: "Suchdomäne",
    incomplete: "Adresse mit Präfix eingeben, z. B. 192.168.1.20/24.",
    cannotCheck: "Das Board konnte zu dieser Adresse nicht befragt werden.",
    apply: "Anwenden",
    tryIt: "Ausprobieren",
    windowLabel: "Bestätigen innerhalb von",
    discard: "Änderungen verwerfen",
    tryItNote:
      "Ausprobieren setzt die Adresse auf dem Board und nimmt sie von selbst zurück, sofern Sie nicht bestätigen — von dieser Seite, neu geladen unter der neuen Adresse.",
    applyWarning:
      "Das ändert die Adresse, unter der Sie das Board gerade erreichen. Diese Seite antwortet hier dann nicht mehr. Öffnen Sie sie unter der neuen Adresse und bestätigen Sie innerhalb von {{seconds}} Sekunden, sonst stellt das Board die alte Adresse von selbst wieder her.",
    applied: "Angewendet, noch nicht übernommen",
    appliedNote:
      "Öffnen Sie diese Seite unter der neuen Adresse und bestätigen Sie, bevor das Zeitfenster abläuft, sonst geht es zurück.",
    applyFailed: "Die Adresse wurde nicht angewendet",
    pendingTitle: "{{address}} wartet auf Bestätigung",
    pendingNoClock: "Das Zeitfenster läuft.",
    countdown: "Noch {{seconds}} Sekunden zum Bestätigen.",
    tryingNow:
      "Sie probieren es aus. Nichts wird übernommen, bis Sie bestätigen.",
    confirm: "Behalten",
    confirmed: "Übernommen. Ein Neustart kommt jetzt hierher zurück.",
    confirmFailed: "Die Adresse wurde nicht übernommen",
    revertNow: "Alte Adresse jetzt wiederherstellen",
    confirmFromThere:
      "Eine Bestätigung zählt nur, wenn sie unter der neuen Adresse ankommt — diese Seite, dort geöffnet. Von einer Shell auf dem Board beweist sie nichts und wird abgelehnt.",
    wasReverted:
      "Die Änderung von {{at}} wurde zurückgenommen, weil sie nicht bestätigt wurde.",
    applyFailedRevert:
      "Die Änderung von {{at}} konnte nicht angewendet werden; die vorherige Adresse wurde sofort wiederhergestellt.",
    fileUnreadable:
      "Die interfaces-Datei des Boards konnte nicht gelesen werden. Eine bestätigte Änderung ersetzt die gesamte Datei und behält eine Kopie als /etc/network/interfaces.hand-written.<Zeit>.",
    fileHandEdited:
      "Die interfaces-Datei des Boards wurde von Hand geschrieben. Eine bestätigte Änderung ersetzt die gesamte Datei und behält eine Kopie als /etc/network/interfaces.hand-written.<Zeit>.",
    fileKept: "Die vorherige Datei wurde als {{path}} aufbewahrt.",
    replaceTitle: "interfaces-Datei ersetzen?",
    replaceWarning:
      "Die interfaces-Datei des Boards wurde von Hand geschrieben. Eine bestätigte Änderung ersetzt die gesamte Datei; eine Kopie bleibt als /etc/network/interfaces.hand-written.<Zeit> erhalten.",
    revertFailed: "Die alte Adresse wurde nicht wiederhergestellt",
    noBridgeTitle: "Dieses Board hat keine Bridge {{name}}",
    noBridgeBody:
      "Diese Seite verwaltet nur die Bridge {{name}} und ist hier daher schreibgeschützt. Unten stehen die Schnittstellen des Boards. Ändern Sie sie per SSH oder stellen Sie das Standard-Layout mit {{name}} wieder her.",
    defaultRoute: "Standardroute",
    noAddress: "keine Adresse",
  },
  metrics: {
    portSettings: "Ports / VLANs",
    linkSpeedFor: "Link-Geschwindigkeit für {{port}}",
    autoSpeed: "Automatisch",
    traffic: "Datenverkehr",
    errors: "Fehler & Drops",
    macs: "MAC-Tabelle",
    vlans: "VLANs",
    ingress: "Empfang",
    egress: "Versand",
    packets: "Pakete",
    bytes: "Datenmenge",
    rxErrors: "RX-Fehler",
    txErrors: "TX-Fehler",
    crc: "CRC-Fehler",
    rxDrops: "RX-Drops",
    txDrops: "TX-Drops",
    collisions: "Kollisionen",
    changes: "Linkwechsel",
    port: "Port",
    all: "Alle Ports",
    search: "MAC-Adresse suchen",
    empty: "Keine passenden Einträge",
    loading: "Messwerte werden geladen …",
    unavailable: "Messwerte nicht verfügbar. Erneut versuchen.",
    idle: "Kein Link",
    rate: "Mbit/s",
    flowScale:
      "Download + Upload unter 64 kbit/s werden grau angezeigt. Der Switch summiert alle Port-Eingänge, auch bei Transfers zwischen Nodes.",
    flow: "Datenfluss",
    perspective:
      "RX = Download, TX = Upload. Nodes aus Node-Sicht, GE-Ports aus Switch-Sicht.",
    counters:
      "Aus Switch-Sicht · Gesamtzähler pro Port. CRC-Fehler sind in den RX-Fehlern enthalten. Drops werden separat gezählt. Wenn dein eigener Switch LLDP-Pakete sendet, steigen die RX-Drops von GE0 und GE1 etwa alle 30 Sekunden um eins. Das ist harmlos.",
    learned:
      "Gelernte Unicast-Adressen. Einträge können nach Inaktivität verschwinden.",
    bond: "Uplink",
    independent: "Einzelports",
    backup: "Active Backup",
    activePort: "Aktiver Port",
    refresh: "Aktualisieren",
    totals: "Gesamt",
    latest: "Letzte Messung",
    link: "Link",
    filter: "Nach Port filtern",
    history: "Verlauf",
    noData: "Keine Daten",
    node: "Node",
    qos: "QoS & Limits",
    intoSwitch: "In den Switch (Mbit/s)",
    outOfSwitch: "Aus dem Switch (Mbit/s)",
    qosDirections:
      "In den Switch geht, was ein Node sendet und was auf GE0 und GE1 aus deinem Netzwerk ankommt. Aus dem Switch ist die Gegenrichtung.",
    trialElsewhere: "Eine Änderung unter „{{tab}}“ wartet auf Bestätigung.",
    showTrial: "Anzeigen",
    refreshFailed:
      "Aktualisierung fehlgeschlagen. Die zuletzt abgerufenen Werte bleiben sichtbar.",
    macsTruncated:
      "Die Tabelle und die Suche sind auf die ersten 512 gelernten Adressen begrenzt.",
    qosChanged:
      "Die QoS-Einstellungen wurden während der Bearbeitung geändert. Prüfe die aktuellen Limits, bevor du Änderungen übernimmst.",
    qosDiscard: "Entwurf verwerfen und aktuelle Limits laden",
    qosExpired:
      "Der QoS-Test ist abgelaufen oder wurde ersetzt. Prüfe die aktuellen Limits.",
    qosConflict:
      "Eine andere Netzwerkänderung steht aus oder der Test hat sich geändert. Prüfe den Status und versuche es erneut.",
    priority: "Priorität",
    qosUnsupported:
      "QoS-Portlimits werden von dieser Firmware noch nicht unterstützt.",
    qosUnavailable: "QoS-Daten sind nicht verfügbar.",
    qosPending: "QoS-Test läuft noch ({{seconds}} s).",
    unlimited: "Unbegrenzt",
    qosHint:
      "Bei Auslastung hat 7 Vorrang vor 0. Ohne Bestätigung werden Änderungen nach 120 Sekunden zurückgesetzt.",
    qosPauseWarning:
      "Wenn ein Node dauerhaft schneller sendet, als das Limit erlaubt, können Pause-Frames des Switches die Verbindung blockieren. Das betrifft vor allem UDP-Verkehr. TCP passt seine Senderate meist an. Bei Verbindungsproblemen das Limit aufheben oder Pause-Frames auf dem betroffenen Node mit folgendem Befehl deaktivieren.",
    qosLowUplinkWarning:
      "Ein Limit unter 10 Mbit/s auf GE0 oder GE1 kann den Fernzugriff auf das BMC unterbrechen. 0 bedeutet unbegrenzt.",
    qosLowUplinkAccept:
      "Ich verstehe das Risiko und möchte dieses niedrige Uplink-Limit testen.",
  },
  switchConfig: {
    badgeFilteringOn: "VLAN-Filter an",
    badgeFilteringOff: "VLAN-Filter aus",
    badgeStpOn: "STP an",
    badgeStpOff: "STP aus",
    badgeLagOn: "LACP an",
    oneNetwork:
      "Alle Ports teilen ein Netzwerk. Die VLAN-Spalten gelten erst mit aktivem Filter.",
    link: "Verbindung",
    traffic: "Datenverkehr",
    untaggedOn: "Untagged-VLAN auf {{port}}",
    taggedOn: "Tagged-VLANs auf {{port}}",
    none: "keins",
    bmcUntaggedOnly:
      "Dieses Board liest nur untagged Frames; ein Tag hier wäre Verkehr, den es nicht sehen kann.",
    startFrom: "Ausgehen von",
    filtering:
      "VLANs beachten (aus heißt ein flaches Netzwerk, was auch immer in der Tabelle steht)",
    spanningTree:
      "Spanning Tree, damit zwei Uplinks in dasselbe Netz keine Schleife bilden können",
    names: "Namen für diese VLANs",
    unnamed: "unbenannt",
    notNumbers: "Etwas in der Tabelle ist keine VLAN-Nummer.",
    cannotCheck: "Dieses Board kann eine Konfiguration nicht vorab prüfen.",
    windowLabel: "Bestätigen in",
    confirmFromHere:
      "Bestätigen Sie von dem Browser oder Rechner aus, über den Sie dieses Board erreichen — das ist der Beweis. Eine Bestätigung aus einer Shell auf dem Board selbst beweist nichts, und das Board weist sie ab.",
    thisBoard: "dieses Board",
    lacpUplink: "LACP-Uplink",
    bondSlave: "Bond-Slave",
    backupHint:
      "Beim Start wird ge0 bevorzugt. Der Switch leitet nur über einen Port weiter. Nach dem Wechsel bleibt ge1 aktiv, bis dessen Verbindung ausfällt.",
    bondSlaveHint:
      "Uplink-VLANs gehören auf bond0. Die Mitglieder ge0 und ge1 haben keine eigenen VLANs.",
    lacpShort: "LACP-Uplink (bond0)",
    lacp: "ge0 und ge1 zu einer 802.3ad-Verbindung bündeln. Die Gegenstelle braucht LACP auf beiden Ports. Aus: zwei unabhängige Uplinks.",
    handWritten:
      "Die Netzwerkdatei des Boards (/etc/network/interfaces) wurde von Hand geschrieben, und {{mode}} braucht bond0 darin, damit ein Neustart den Bond hochfahren kann. Eine bestätigte {{mode}}-Änderung ersetzt die gesamte Datei und behält eine Kopie als /etc/network/interfaces.hand-written.<Zeit>. Oder {{mode}} aus lassen und die eigene Datei behalten.",
    replaceHandWritten: "Meine handgeschriebene Netzwerkdatei ersetzen",
    bondExists:
      "bond0 existiert auf diesem Board bereits, und das Board hat es nicht angelegt (eine handgeschriebene Netzwerkdatei oder ein früherer Lauf). Es erneut anzulegen würde scheitern, daher wurde nichts geändert. bond0 entfernen oder von Hand weiter verwalten und unabhängige Uplinks nutzen.",
    spanningTreeLag:
      "Spanning Tree ist aus, weil bond0 ein einzelner logischer Uplink ist.",
    apply: "Anwenden",
    applyWarning:
      "Dies ändert den Switch, über den Sie verbunden sind. Die Änderung wird angewendet, aber NICHT behalten: Erreicht diese Seite das Board nicht innerhalb von etwa {{seconds}} Sekunden, stellt das Board die vorherige Konfiguration selbst wieder her. Dann ist nichts kaputt — neu laden und erneut versuchen.",
    applied: "Angewendet, aber noch nicht behalten.",
    appliedNote:
      "Bestätigen Sie, bevor das Zeitfenster abläuft, sonst wird zurückgesetzt.",
    applyFailed: "Die Konfiguration wurde nicht angewendet",
    pendingTitle: "Eine Änderung wartet auf Bestätigung",
    waitingForUplink:
      "Der Countdown läuft noch nicht: Der Uplink leitet noch nicht weiter. Spanning Tree hält einen Port erst für seine eigene Verzögerung zurück.",
    countdown: "Noch {{seconds}} Sekunden zum Bestätigen.",
    confirm: "Behalten",
    confirmed: "Behalten. Ein Neustart kehrt jetzt hierher zurück.",
    confirmFailed: "Die Änderung wurde nicht behalten",
    revertNow: "Jetzt zurücksetzen",
    revertFailed: "Die alte Konfiguration wurde nicht zurückgesetzt",
    wasReverted:
      "Ihre Änderung um {{at}} wurde zurückgesetzt, weil sie nicht rechtzeitig bestätigt wurde.",
    oneAtATime:
      "Bestätigen oder verwerfen Sie die wartende Änderung, bevor Sie eine weitere anwenden.",
    edit: "Bearbeiten",
    filteringShort: "VLAN-Filterung",
    stpShort: "Spanning Tree (STP)",
    filteringOnNote: "Jeder Port erreicht nur die bei ihm aufgeführten VLANs.",
    presetPlaceholder: "Mit einer Vorlage beginnen…",
  },
  console: {
    inputTerm: "Eingabe hier",
    header: "Serielle Konsole",
    nodeSelect: "Knoten",
    readerTask: "Lese-Task",
    readerRunning: "läuft",
    readerInitialized: "nicht gestartet",
    readerStopped: "gestoppt",
    readerUnknown: "nicht gemeldet",
    readerUnavailable:
      "Dieser BMC-Daemon meldet keinen Status des seriellen Lese-Tasks.",
    readerNote:
      "Dies ist der Zustand des UART-Lese-Tasks im Daemon, nicht der des Moduls. Ein ausgeschaltetes oder ein gebootetes und stilles Modul hat einen Lese-Task im selben Zustand wie ein Modul mitten im Startvorgang.",
    stateConnecting: "verbinde",
    stateOpen: "verbunden",
    stateClosed: "geschlossen",
    stateFailed: "nicht verbunden",
    negotiated: "als {{protocol}}",
    closeCode: "Schließcode {{code}}",
    closeCodeReason: "Schließcode {{code}}: {{reason}}",
    reconnectButton: "Neu verbinden",
    clearButton: "Leeren",
    redrawButton: "Neu zeichnen",
    noSession:
      "Es gibt kein Sitzungstoken, mit dem sich die Konsole authentifizieren könnte. Melden Sie sich ab und wieder an.",
    failed: {
      certificate:
        "Ihr Browser vertraut dem Zertifikat dieses Boards nicht. Der Rest dieser Seite funktioniert, weil Sie die Warnung akzeptiert haben, und das gilt nicht für einen WebSocket \u2014 und genau das ist die Konsole. Zwei Abhilfen: der Zertifizierungsstelle des Boards im Browser vertrauen, oder das Board über die Flotte erreichen, wo TLS auf einem bereits vertrauten Zertifikat endet.",
      session:
        "Das Board hat diese Sitzung abgelehnt. Melden Sie sich erneut an; die Konsole wurde aus demselben Grund abgelehnt wie alles andere auf dieser Seite.",
      daemon:
        "Der Daemon dieses Boards ist zu alt für die Konsole. Aktualisieren Sie die Firmware, dann funktioniert sie; an Ihrem Zertifikat oder Ihrer Sitzung liegt es nicht.",
      unreachable:
        "Das Board hat überhaupt nicht geantwortet, die Konsole ist also nicht das Problem. Möglicherweise startet es neu oder ist nicht im Netz.",
    },
    failedHint:
      "Ein Browser sagt nicht, warum ein WebSocket-Handshake fehlgeschlagen ist; alle Ursachen erscheinen hier als Schließen ohne Grund. Wenn der Rest dieser Seite funktioniert, liegt es meist am Zertifikat des Boards: ein Browser öffnet keinen WebSocket zu einem Zertifikat, dem er nicht vertraut, und das Akzeptieren der Warnung gilt für diese Verbindung NICHT. Vertrauen Sie der Zertifizierungsstelle des Boards, oder nutzen Sie die Flotte, wo TLS auf einem bereits vertrauten Zertifikat endet. Die anderen beiden Ursachen sind ein abgelehntes Sitzungstoken und ein zu alter Daemon.",
    inputNote:
      "Tasten gehen genau wie getippt an das Modul, auch Strg-C, Tab und die Pfeiltasten. Der HTTP-Schreiber unten hängt immer ein Zeilenende an und kann diese daher nicht senden: für Skripte, nicht für einen Boot-Prompt.",
    ariaTerminal: "Serielle Konsole für Knoten {{nodeId}}",
    restTitle: "Die zeilenorientierte Alternative",
    restIntro:
      "Dieselbe UART ist auch über einfaches HTTP erreichbar, ohne WebSocket:",
    restRead: "gibt den gesamten 16-KiB-Puffer des Knotens zurück.",
    restWrite: "schreibt eine Zeile.",
    localIntro:
      "Auf dem BMC selbst ist /dev/ttyNodeN die gemeinsame Konsole des Knotens, N ist die Knotennummer (1 bis 4). Sie zeigt genau, was diese Seite zeigt, und ein lokales Werkzeug kann hineintippen:",
    localSpeed:
      "Die Geschwindigkeit wird in den Einstellungen des Knotens (Leistungssteuerung, Bearbeiten) festgelegt, nicht vom Werkzeug.",
    wrongSpeed:
      "Das sieht nach der falschen Konsolengeschwindigkeit aus. RK1 nutzt 1500000, CM4 und die meisten anderen 115200.",
    wrongSpeedNow: "Dieser Knoten ist auf {{baud}} Baud eingestellt.",
    wrongSpeedHow:
      "Stellen Sie die Konsolengeschwindigkeit für Knoten {{nodeId}} unter Leistungssteuerung, Bearbeiten ein.",
    wrongSpeedAction: "Leistungssteuerung öffnen",
    speedChange: "ändern",
  },
  usb: {
    header: "USB-Route",
    modeSelect: "USB-Modus",
    nodeSelect: "Verbundener Knoten",
    submitButton: "Ändern",
    changeSuccessTitle: "USB-Modus geändert",
    changeSuccessMessage: "USB-Modus erfolgreich geändert.",
    changeFailedTitle: "Ändern des USB-Modus fehlgeschlagen",
    mode: {
      definitionsTitle: "Definitionen des USB-Modus",
      usageWord: "Verwendung",
      hostDefinition: "Schaltet die Stromversorgung des USB_OTG-Ports ein.",
      hostUsage:
        "Verwenden Sie diese Option, wenn Sie USB-Geräte (wie Tastatur, Maus, USB-Laufwerk usw.) über den USB_OTG-Port mit unterstützten Modulen verbinden möchten.",
      device: "Gerät",
      deviceDefinition:
        "Der Standardmodus. Schaltet die USB_OTG-Stromversorgung aus.",
      deviceUsage: "In allen anderen Fällen verwenden.",
      flashDefinition:
        "Versetzt das Modul in den Flash-Modus und setzt den USB_OTG in den Gerätemodus.",
      flashUsage:
        "Verwenden Sie diese Option, um das Modul über den USB_OTG-Port zu flashen.",
      usbNode1: "Node 1 USB-A Kompatibilitätsmodus",
      usbNode1Definition:
        "Durch Auswahl dieser Option wird die primäre USB-Schnittstelle von Node 1 zum USB-A-Anschluss geleitet. Einige Module wie Raspberry Pi CM4 haben keine sekundäre Schnittstelle und funktionieren daher nicht.",
      usbNode1Usage:
        "Verwenden Sie diese Option, wenn USB-Geräte beim Einstecken nicht erkannt werden.",
    },
  },
  firmwareUpgrade: {
    showFewer: "weniger anzeigen",
    releaseNotes: "Hinweise",
    parkButton: "Auf die SD-Karte hochladen",
    parkModalTitle: "Dieses Image auf die Karte laden?",
    parkModalDescription:
      "Das Image wird auf die SD-Karte geschrieben, mehr nicht: kein Neustart, nichts bereitgestellt. Es erscheint dann in der Liste oben und lässt sich wie jede andere Version installieren.",
    statusUpdateInstall: "{{version}} installieren",
    checkingStale:
      "Die Prüfung läuft noch – die Liste ist möglicherweise veraltet. Laden Sie die Seite später neu.",
    confirmFrom: "Installiert von {{source}} ({{repo}}).",
    statusUpdateNoSource:
      "Keine konfigurierte Quelle ist {{repo}}; von hier lässt sich das nicht installieren.",
    confirmNotListed:
      "Die Liste unten enthält diese Version noch nicht. Das Board lädt sie direkt von {{source}}.",
    directButton: "Hochladen und installieren",
    directModalTitle: "Dieses Image installieren?",
    directModalDescription:
      "Das Image wird in den freien Slot geschrieben und für den nächsten Start bereitgestellt. Bis zum Neustart ändert sich nichts. Ist bereits ein Update bereitgestellt, lehnt das Board ab.",
    directNoCard:
      "Dieses Board hat keine nutzbare SD-Karte, das Image lässt sich also nicht für später ablegen. Es wird sofort installiert: in den freien Slot geschrieben und für den nächsten Start bereitgestellt. Bis zum Neustart ändert sich nichts.",
    installDirectly: "Stattdessen direkt installieren",
    dismiss: "Schließen",
    successStaged: "Image für den nächsten Start bereitgestellt",
    successStagedMessage:
      "Bis zum Neustart ändert sich nichts; die Schaltfläche zum Neustarten ist im Bereich oben.",
    rebootToApply: "Zum Anwenden neu starten",
    firmwareSlots: "Firmware-Slots",
    promotionPassed: "Bestanden",
    promotionRolledBack: "Zurückgesetzt",
    promotionUnknown: "Aufgezeichnet",
    statusCurrent: "Aktuell",
    statusUpdate: "Update verfügbar · {{version}}",
    uploadButton: ".tpu hochladen",
    sourcesButton: "Quellen",
    colSource: "Quelle",
    colChecksum: "Prüfsumme",
    showAllVersions: "Alle {{count}} Versionen anzeigen",
    slotNothingStaged: "nichts vorgemerkt",
    slotRunning: "Laufend",
    slotVersionUnreadable: "Version nicht lesbar",
    slotMissing: "nicht gemeldet",
    slotNextboot: "Nächster Start",
    slotStagedUnknown: "nicht lesbar",
    slotStagedTitle: "Ein Update ist vorgemerkt",
    slotStagedDescription:
      "Der nächste Neustart startet den anderen Slot. Bis dahin läuft auf dem Board weiterhin die unten aufgeführte Firmware.",
    slotStagedDescriptionNamed:
      "Der nächste Neustart startet {{version}}. Bis dahin läuft auf dem Board die unten aufgeführte Firmware.",
    slotStagedUnnamed: "ohne Namen aufgezeichnet",
    checking: "Quellen werden jetzt geprüft",
    keepPageOpen:
      "Lassen Sie diese Seite offen, bis \u201egestaged\u201c erscheint. Neu laden oder den Tab schließen beendet die Anfrage, die die Antwort liefert.",
    uploadCanClose:
      "Sie können dieses Fenster schließen; der Fortschritt bleibt auf der Seite sichtbar. Lassen Sie die Seite offen, bis der Upload abgeschlossen ist.",
    installConfirm: "Installieren",
    installDismiss: "Nicht installieren",
    updateStable: "Stabiler Kanal",
    updateEdge: "Edge-Kanal",
    updateUnavailable:
      "konnte nicht geprüft werden — das Board hat möglicherweise keine Route zu GitHub",
    slotPromotion: "Letzte Übernahme",
    slotsUnavailable: "Dieser BMC-Daemon meldet keine Firmware-Slots.",
    slotsAbsent:
      "Dieses Board meldet kein A/B-Firmware-Layout, es gibt also keinen zweiten Slot und nichts, wohin zurückgerollt werden könnte.",
    slotRollbackNote:
      "Das Rollback-Volume ist nicht eingebunden, daher kann seine Version auf einem laufenden System nicht gelesen werden. Das Volume und seine Größe sind alles, was das Board darüber meldet.",
    slotPromotionNote:
      "Die Übernahme ist das Urteil der bordeigenen Startprüfung beim letzten Start. Ein Board, das seine Prüfungen nicht bestanden hat und auf die vorherige Firmware zurückgekehrt ist, sagt das hier und sonst nirgends.",
    fileInput: ".tpu- oder .tpu.xz-Datei",
    checksumPending: "SHA-256 wird berechnet …",
    checksumFailed:
      "SHA-256 konnte nicht berechnet werden. Gib die erwartete Prüfsumme ein oder lass das Feld leer, um ohne Prüfsumme fortzufahren.",
    shaInput: "SHA-256 (optional)",
    checksumInvalid:
      "Gib eine SHA-256-Prüfsumme mit 64 Hexadezimalzeichen ein.",
    checksumMismatch:
      "Die eingegebene SHA-256-Prüfsumme stimmt nicht mit der ausgewählten Datei überein.",
    ariaProgress: "Fortschritt der Firmware-Aktualisierung",
    uploading: "BMC-Firmware wird hochgeladen...",
    writing: "Firmware wird auf das BMC geschrieben...",
    success: "Image auf der SD-Karte abgelegt",
    successMessage:
      "Es steht jetzt unter SD-Karte in der Versionsliste unten, wo Sie es installieren können.",
    uploadFailed: "Hochladen der BMC-Firmware fehlgeschlagen",
    writtenData: "{{written}} geschrieben",
    error: "Ein Fehler ist aufgetreten",
  },
  flashNode: {
    header: "Knoten flashen",
    nodeSelect: "Knoten",
    fileInput: "Datei (Remote oder lokal)",
    skipCrc: "CRC überspringen",
    submitButton: "Betriebssystem installieren",
    ariaProgress: "Fortschritt beim Flashen",
    flashModalTitle: "Betriebssystemabbild installieren",
    flashModalDescription:
      "Sie sind dabei, ein neues Image auf den ausgewählten Knoten zu überschreiben.",
    uploading: "Übertrage Image auf Knoten {{nodeId}}...",
    flashing: "Flashe Image auf Knoten {{nodeId}}...",
    flashingCrc: "Prüfe CRC und flashe Image auf Knoten {{nodeId}}...",
    transferRefused: "Das Image wurde nicht übertragen",
    transferFailed:
      "Übertragung des Images auf Knoten {{nodeId}} fehlgeschlagen",
    success: "Flashen erfolgreich",
    successMessage: "Image erfolgreich auf den Knoten geflasht",
  },
  about: {
    boardModel: "Board-Modell",
    boardSerial: "Board-Seriennummer",
    firmwareVersion: "Firmware-Version",
    daemonVersion: "Daemon-Version",
    unavailable: "Version nicht verfügbar",
    buildTime: "Build-Zeit",
    buildVersion: "Build-Version",
    buildrootRelease: "Buildroot-Release",
    kernel: "Linux-Kernel",
    apiVersion: "API-Version",
    ariaCopy: "{{value}} kopieren",
    copied: "Kopiert",
  },
  certificate: {
    ownCaNote:
      "Ein Browser, der Ihrer eigenen Zertifizierungsstelle vertraut, braucht keine Ausnahme, und die serielle Konsole funktioniert.",
    ownCaGuide: "So geht es",
    sourceAcme:
      "Das Board hat dieses Zertifikat von Ihrer Zertifizierungsstelle (CA) und erneuert es selbst.",
    sourceAcmeOff:
      "Dieses Zertifikat stammt von Ihrer CA. Die automatischen Zertifikate sind jetzt aus, also erneuert es niemand. Schalten Sie sie wieder ein oder entfernen Sie es.",
    sourceReplaced:
      "Die automatischen Zertifikate ersetzen dieses hochgeladene Zertifikat durch eines von Ihrer CA.",
    sourceWaiting:
      "Das Board nutzt sein eigenes Zertifikat, bis Ihre CA eines schickt.",
    locked:
      "Die automatischen Zertifikate sind an, darum können Sie hier kein Zertifikat hochladen oder entfernen. Schalten Sie sie zuerst aus.",
  },
  acme: {
    title: "Automatische Zertifikate (ACME)",
    intro:
      "Das Board kann sein Zertifikat von Ihrer eigenen Zertifizierungsstelle (CA) holen und selbst erneuern.",
    port80: "Die CA muss dieses Board auf Port 80 erreichen.",
    on: "An",
    setUp: "Automatische Zertifikate einschalten (ACME)",
    directory: "Adresse der CA",
    names: "Namen",
    hostName: "Der Hostname des Boards",
    lastSuccess: "Letzter Erfolg",
    lastAttempt: "Letzter Versuch",
    nextAttempt: "Nächster Versuch",
    never: "Keiner",
    asking: "Die CA wird jetzt gefragt…",
    unplanned: "Noch keine Zeit geplant",
    afterClock: "Sobald die Uhr gestellt ist",
    clock:
      "Warten auf die Uhr. Das Board fragt die CA erst, wenn seine Uhr gestellt ist.",
    lastError: "Letzter Fehler",
    readFailed:
      "Das Board hat den Zustand nicht geliefert. Wenn sich das Zertifikat gerade geändert hat, laden Sie diese Seite neu.",
    turnOn: "Einschalten",
    change: "Einstellungen ändern",
    renew: "Jetzt erneuern",
    turnOff: "Ausschalten",
    turnOffTitle: "Automatische Zertifikate ausschalten?",
    turnOffConfirm:
      "Das jetzige Zertifikat bleibt in Gebrauch, aber das Board erneuert es nicht mehr. Das Board vergisst sein Konto bei der CA und den EAB-Schlüssel.",
    onTitle: "Automatische Zertifikate einschalten",
    editTitle: "Einstellungen der automatischen Zertifikate",
    urlField: "Verzeichnisadresse der CA",
    urlHint:
      "Das Board fordert ein Zertifikat für den Schlüssel an, den es bereits verwendet. Der Schlüssel, den das Board selbst erzeugt, ist ECDSA P-384: Eine CA, die nur RSA zulässt, lehnt ihn ab.",
    caField: "Stammzertifikat der CA (PEM-Text)",
    caFile: "Datei wählen",
    fileFailed: "Die Datei konnte nicht gelesen werden.",
    namesField: "Namen für das Zertifikat",
    namesHint:
      "DNS-Namen oder IP-Adressen, einer je Zeile. Leer lassen für den Hostnamen des Boards.",
    eabLegend: "External Account Binding (EAB), nur wenn Ihre CA es verlangt",
    eabKeep: "Gespeicherten Schlüssel behalten (Schlüssel-ID {{id}})",
    eabReplace: "Neuen Schlüssel eingeben",
    eabRemove: "Gespeicherten Schlüssel entfernen",
    keyId: "Schlüssel-ID",
    hmacKey: "HMAC-Schlüssel",
    hmacHint:
      "Nach dem Speichern zeigt das Board diesen Schlüssel nie wieder an.",
    replace:
      "Ja, das auf dieses Board hochgeladene Zertifikat darf ersetzt werden.",
    browserNote:
      "Ein Browser, der Ihrer CA nicht vertraut, zeigt nach dem Wechsel eine Warnung. Fügen Sie zuerst das Stammzertifikat der CA im Browser hinzu.",
    save: "Änderungen speichern",
    problems: {
      url: "Geben Sie die Verzeichnisadresse Ihrer CA ein.",
      ca: "Fügen Sie das Stammzertifikat Ihrer CA ein.",
      privateKey:
        "Das war ein privater Schlüssel. Er wurde nicht gesendet, und das Feld wurde geleert. Fügen Sie nur das Zertifikat ein.",
      eabHalf: "Geben Sie die Schlüssel-ID und den HMAC-Schlüssel ein.",
      eabMoved:
        "Der gespeicherte Schlüssel gehört zur alten CA-Adresse. Geben Sie einen neuen ein oder entfernen Sie ihn.",
      replace:
        "Setzen Sie den Haken, um das hochgeladene Zertifikat zu ersetzen.",
    },
    turnedOn: "Die automatischen Zertifikate sind an.",
    saved: "Einstellungen gespeichert.",
    saveFailed: "Die Einstellungen wurden nicht gespeichert",
    renewFailed: "Die Erneuerung wurde nicht gestartet",
    offFailed: "Die automatischen Zertifikate wurden nicht ausgeschaltet",
  },
  otlp: {
    title: "Log-Export (OpenTelemetry)",
    intro: "Die Logs des Boards per OTLP/HTTP an Ihren Log-Server senden.",
    on: "An",
    off: "Aus",
    setUp: "Log-Export einrichten",
    change: "Einstellungen ändern",
    enable: "Logs senden",
    endpoint: "Adresse (vollständige URL)",
    exampleCollector: "OpenTelemetry Collector:",
    exampleVictoria: "VictoriaLogs:",
    secretsNote:
      "Geheimnisse gehören in einen Header, nicht in die Adresse: Das Board zeigt die Adresse an und speichert sie in der Sicherung der Einstellungen.",
    caField: "CA-Zertifikat (PEM-Text)",
    caHint: "Optional. Leer lassen für die CA-Liste des Boards.",
    caStored: "Ein Zertifikat ist gespeichert.",
    caRemove: "Zertifikat entfernen",
    caKeep: "Gespeichertes Zertifikat behalten",
    caFile: "Datei wählen",
    fileFailed: "Die Datei konnte nicht gelesen werden.",
    headers: "Header",
    headersStored: "Gespeichert: {{names}}",
    headersKeep: "Gespeicherte Header behalten",
    headersReplace: "Alle ersetzen",
    headersRemove: "Entfernen",
    headerName: "Name",
    headerValue: "Wert (geheim)",
    headerAdd: "Header hinzufügen",
    headerDrop: "Header {{number}} entfernen",
    headerHint: "Nach dem Speichern zeigt das Board einen Wert nie wieder an.",
    headersDropped:
      "Server oder CA wurden geändert, deshalb entfernt das Board die gespeicherten Header. Geben Sie sie erneut ein.",
    plainText:
      "Mit http:// kann jeder auf dem Weg durchs Netz die Header mitlesen. Nutzen Sie möglichst https://.",
    kernel: "Auch Kernel-Meldungen senden",
    test: "Testzeile senden",
    testing: "Testzeile wird gesendet…",
    testOk: "Der Server hat die Testzeile angenommen.",
    testBad: "Die Testzeile wurde nicht angenommen.",
    testStatus: "HTTP-Status: {{status}}",
    testBusy:
      "Das Board hat den Test nicht gestartet. Vielleicht läuft schon einer.",
    testFailed: "Der Test wurde nicht ausgeführt",
    waiting: "Wartend",
    sent: "Gesendet",
    dropped: "Verworfen",
    lastSuccess: "Letzter Erfolg",
    lastError: "Letzter Fehler",
    never: "Keiner",
    readFailed: "Das Board hat den Zustand nicht geliefert.",
    saved: "Einstellungen für den Log-Export gespeichert.",
    saveFailed: "Die Einstellungen wurden nicht gespeichert",
    changedMeanwhile:
      "Die Einstellungen wurden inzwischen geändert, deshalb wurde nichts gespeichert. Wenn Sie die neuen Einstellungen laden, gehen Ihre Eingaben hier verloren.",
    loadNew: "Neue Einstellungen laden",
    saveAnyway: "Trotzdem speichern",
    caOtherHost:
      "Das gespeicherte CA-Zertifikat bleibt, und das Board vertraut dann keinem anderen. Wenn der neue Server es nicht verwendet, wählen Sie „Zertifikat entfernen“.",
    problems: {
      url: "Geben Sie eine vollständige Adresse ein, die mit http:// oder https:// beginnt.",
      userInfo:
        "Nehmen Sie Benutzername und Passwort aus der Adresse. Setzen Sie sie in einen Header.",
      privateKey:
        "Das war ein privater Schlüssel. Er wurde nicht gesendet, und das Feld wurde geleert. Fügen Sie nur das Zertifikat ein.",
      headerHalf: "Geben Sie Name und Wert des Headers ein.",
      headerName:
        "Ein Header-Name hat keine Leerzeichen und keinen Doppelpunkt.",
      headerTwice: "Jeder Header-Name darf nur einmal vorkommen.",
    },
  },
  sshKeys: {
    title: "SSH-Schlüssel",
    intro:
      "Ein Schlüssel in dieser Liste meldet sich über SSH als root an, mit voller Kontrolle über das Board.",
    tooOld:
      "Die Firmware dieses Boards ist zu alt, um SSH-Schlüssel hier zu verwalten. Aktualisiere die Firmware.",
    noKeys: "Keine Schlüssel.",
    noComment: "Kein Kommentar",
    bits: "{{bits}} Bit",
    options: "Optionen",
    optionsNote:
      "Die Zeile beginnt mit Optionen wie from= oder command=, die diesen Schlüssel einschränken können.",
    certAuthority: "cert-authority",
    certAuthorityNote:
      "Dieser Schlüssel meldet sich nicht selbst an. Jedes von ihm signierte Zertifikat kann es.",
    unreadable:
      "Zeilen der Schlüsseldatei, die das Board nicht lesen kann: {{count}} (Zeilennummern: {{numbers}}). Sie wurden von Hand geschrieben und bleiben unverändert.",
    listFailed: "Die Schlüssel konnten nicht gelesen werden",
    add: "Schlüssel hinzufügen",
    addTitle: "SSH-Schlüssel hinzufügen",
    field: "Öffentlicher Schlüssel (eine Zeile aus einer .pub-Datei)",
    chooseFile: ".pub-Datei wählen",
    submit: "Hinzufügen",
    emptyInput:
      "Füge einen öffentlichen Schlüssel ein oder wähle eine .pub-Datei.",
    multiline: "Das ist mehr als eine Zeile. Füge je einen Schlüssel hinzu.",
    privateKey:
      "Das war ein privater Schlüssel. Er wurde nicht gesendet, und das Feld wurde geleert. Verwende die .pub-Datei.",
    fileFailed: "Die Datei konnte nicht gelesen werden.",
    added: "Schlüssel hinzugefügt.",
    already: "Dieser Schlüssel war schon vorhanden.",
    addFailed: "Hinzufügen des Schlüssels: Das Board meldet ein Problem",
    remove: "Entfernen",
    removeNamed: "Entfernen: Schlüssel {{name}}",
    removeTitle: "Diesen Schlüssel entfernen?",
    lastKey:
      "Das ist der letzte Schlüssel. Danach braucht die Anmeldung über SSH das Passwort.",
    lastReadableKey:
      "Das ist der letzte Schlüssel, den das Board lesen kann. Wenn keine der unlesbaren Zeilen einen funktionierenden Schlüssel enthält, braucht die Anmeldung über SSH dann das Passwort.",
    removed: "Schlüssel entfernt.",
    removeFailed: "Entfernen des Schlüssels: Das Board meldet ein Problem",
  },
  ui: {
    aboutThis: "Über {{subject}}",
    readMore: "Mehr dazu",
    save: "Speichern",
    cancel: "Abbrechen",
    continue: "Fortfahren",
    reboot: "Neu starten",
    selectPlaceholder: "Auswählen...",
    pageNotFound: "Seite nicht gefunden",
    backToHome: "Zurück zur Startseite",
    ariaPasswordVisibility: "Passwort-Sichtbarkeit umschalten",
    ariaUploadFile: "Datei hochladen",
    durationDays: "{{value}} T",
    durationHours: "{{value}} Std",
    durationMinutes: "{{value}} Min",
    durationSeconds: "{{value}} Sek",
    staleBundle:
      "Die Oberfläche wurde aktualisiert. Lade die Seite neu, um die neue Version zu verwenden.",
    reloadPage: "Neu laden",
    requestFailed: "Die Änderung wurde nicht übernommen",
    boardDidNotAnswer: "Das Board hat nicht geantwortet",
    changeMayHaveApplied:
      "Die Änderung wurde möglicherweise übernommen, möglicherweise nicht. Prüfe den aktuellen Zustand, bevor du es erneut versuchst.",
  },
  settings: {
    timeOffset: "Versatz {{value}} {{unit}}",
  },
  // SSH keys and the password on several boards at once.
  fleetAccess: {
    title: "Schlüssel und Passwort",
    intro:
      "SSH-Schlüssel und Passwort für mehrere Boards auf einmal. Jedes Board antwortet für sich.",
    boards: "Boards",
    boardsHint:
      "Änderungen gehen an die ausgewählten Boards. Schlagen einige fehl oder werden übersprungen, bleiben nur diese ausgewählt, damit ein zweiter Versuch nur sie erreicht.",
    selectOne: "Wähle mindestens ein Board aus.",
    notOnSelected: "Kein ausgewähltes Board hat diesen Schlüssel.",
    noneAnswered:
      "Kein Board hat geantwortet. Vielleicht ist deine Anmeldung abgelaufen: Lade diese Seite neu.",
    selectAll: "Alle auswählen",
    selectNone: "Keines auswählen",
    readAgain: "Neu einlesen",
    running: "Arbeite an den Boards…",
    state: {
      loading: "wird gelesen…",
      ready: "bereit",
      factory: "noch mit Werkspasswort: nur das Passwort lässt sich ändern",
      tooOld: "Firmware zu alt für SSH-Schlüssel",
      noAnswer: "keine Antwort",
      failed: "nicht lesbar:",
      oldOrSignedOut:
        "Firmware zu alt für SSH-Schlüssel, oder deine Anmeldung ist abgelaufen",
      signedOut: "deine Anmeldung ist abgelaufen: Lade diese Seite neu",
    },
    notCounted:
      "Die Schlüssel dieser Boards stehen nicht in der Liste: {{boards}}.",
    onBoards: "Auf: {{boards}}",
    missingOn: "Fehlt auf: {{boards}}",
    differs: "Die Boards haben für diesen Schlüssel nicht dieselbe Zeile.",
    addKey: "Zu den ausgewählten Boards hinzufügen",
    passwordIntro:
      "Für das Konto root jedes ausgewählten Boards. Es ist das Passwort der Weboberfläche und von SSH auf jedem Board. Nach Fehlversuchen kann ein Board eine Weile ablehnen.",
    addResults: "Schlüssel hinzufügen",
    removeResults: "Schlüssel {{fingerprint}} entfernen",
    passwordResults: "Passwort ändern",
    removeFrom: "Er wird entfernt von: {{boards}}.",
    lastKeyOn:
      "Dies ist der letzte Schlüssel auf: {{boards}}. Danach braucht die SSH-Anmeldung dort das Passwort.",
    lastReadableKeyOn:
      "Dies ist der letzte lesbare Schlüssel auf: {{boards}}. Sofern dort keine unlesbare Zeile einen funktionierenden Schlüssel enthält, braucht die SSH-Anmeldung dann das Passwort.",
    result: {
      waiting: "wartet…",
      added: "erledigt: Schlüssel hinzugefügt",
      removed: "erledigt: Schlüssel entfernt",
      changed: "erledigt: Passwort geändert",
      already: "der Schlüssel war schon da",
      absent: "der Schlüssel war nicht da",
      absentAtRead:
        "der Schlüssel war nicht auf diesem Board, als es gelesen wurde",
      signedOut: "deine Anmeldung ist abgelaufen: Lade diese Seite neu",
      noAnswer:
        "keine Antwort. Die Änderung wurde MÖGLICHERWEISE vorgenommen: Prüfe das Board vor einem neuen Versuch.",
      skipped: "übersprungen: {{reason}}",
      refused: "abgelehnt: {{message}}",
      retryAt: "Versuche es nach {{time}} erneut.",
    },
    reason: {
      loading: "das Board wurde noch gelesen",
      noAnswer: "das Board hat beim Lesen nicht geantwortet",
      factory: "das Board hat noch das Werkspasswort",
      tooOld: "die Firmware ist zu alt",
      readFailed: "das Board konnte nicht gelesen werden",
      oldOrSignedOut:
        "die Firmware ist zu alt, oder die Anmeldung ist abgelaufen",
      signedOut: "deine Anmeldung ist abgelaufen: Lade diese Seite neu",
    },
  },
} satisfies OptionalTranslations;

export default translations;
