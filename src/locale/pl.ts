// src/locale/pl.ts
import { type OptionalTranslations } from "@/locale/en";

const translations = {
  navigation: {
    dashboard: "Pulpit",
    network: "Sieć",
    security: "Bezpieczeństwo",
    nodes: "Węzły",
    powerControl: "Sterowanie zasilaniem",
    console: "Konsola",
    flashNode: "Flashowanie węzła",
    // The sidebar's three headings.
    sectionOther: "Inne",
    docs: "Dokumentacja",
    cooling: "Chłodzenie",
    maintenance: "Konserwacja",
  },
  userNav: {
    language: "Język",
    theme: "Motyw",
    themeSystem: "Systemowy",
    themeLight: "Jasny",
    themeDark: "Ciemny",
    logout: "Wyloguj",
  },
  login: {
    header: "Logowanie",
    username: "Nazwa użytkownika",
    password: "Hasło",
    remember: "Zapamiętaj mnie",
    submit: "Zaloguj",
    passwordChanged: "Hasło zostało zmienione. Zaloguj się nowym hasłem.",
    errorCredentials: "Nieprawidłowa nazwa użytkownika lub hasło",
    errorUnknown: "Wystąpił błąd. Spróbuj ponownie później.",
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
    unnamed: "Bez nazwy",
    stateOn: "Wł.",
    stateOff: "Wył.",
    poweredOnAgo: "Włączony {{duration}} temu",
    offSinceUnknown: "Wyłączony od: brak danych",
    attnUpdate: "Dostępne firmware {{version}}",
  },
  info: {
    fanAboveTrip: "powyżej {{celsius}} °C",
    bmcStorage: "Pamięć BMC",
    ariaStorageUtilization: "Wykorzystanie pamięci",
    backupButton: "Utwórz kopię zapasową",
    fanControl: "Sterowanie wentylatorami",
    rebootButton: "Uruchom ponownie",
    reloadDaemonButton: "Przeładuj demona",
    rebootModalTitle: "Czy chcesz ponownie uruchomić?",
    backupSuccess: "Kopia zapasowa została pomyślnie pobrana.",
    backupFailed: "Nie udało się utworzyć kopii zapasowej.",
    rebootSuccess: "BMC jest ponownie uruchamiany...",
    rebootFailed: "Nie udało się ponownie uruchomić BMC",
    reloadDaemonSuccess: "Demon BMC jest przeładowywany...",
    reloadDaemonFailed: "Nie udało się przeładować demona BMC",
    thermalAbsent: "nie wykryto",
    thermalUnavailable: "Ten demon BMC nie zgłasza temperatury płyty.",
    thermalNoSensors:
      "Ta płyta nie zgłasza żadnego czujnika temperatury, więc nie ma czego odczytać.",
    thermalNoSensorsFan:
      "Wentylator pracuje z ostatnio ustawioną wartością, nie mając czego regulować.",
    fanNone:
      "Ta płyta nie zgłasza wentylatora, którym może sterować. Wentylator podłączony do złącza 2-pinowego dostaje stałe 12 V: pracuje z pełną prędkością, a BMC go nie widzi.",
    fanAutomatic: "automatycznie",
    fanStep: "{{cur}} z {{max}}",
    fanStepLabel: "Bieg {{cur}} z {{max}}",
    fanGovernorNote:
      "Jądro reguluje ten wentylator na podstawie temperatury płyty. Ten demon nie potrafi go wstrzymać, więc ustawienie tutaj zostanie cofnięte przy następnym odpytaniu regulatora, kilka sekund później.",
    fanHeld: "regulator wstrzymany",
    fanModeAutomatic: "Automatyczny",
    fanModeManual: "Ręczny",
    fanNotApplied: "Ustawienie wentylatora nie zostało zastosowane",
    fanTrips: "Wentylator przyspiesza przy",
    thermalTrips: "Progi temperatury",
    tripCritical: "{{celsius}} °C krytycznie",
    fanOverrideOff:
      "Utrzymuj wentylator na wybranym poziomie zamiast regulacji przez płytę.",
    fanOverrideOn:
      "Regulator jest wstrzymany. Ten wentylator utrzyma ustawiony tutaj stopień, dopóki nie wyłączysz nadpisania albo płyta się nie zrestartuje.",
    fanOverrideCeiling:
      "Jeśli płyta przekroczy {{celsius}} °C, demon sam odda wentylator regulatorowi.",
    ariaFanOverride: "Wstrzymaj regulator wentylatora {{device}}",
    fanReverted:
      "Płyta przywróciła {{device}} do {{cur}} z {{max}} po ustawieniu na {{requested}}.",
    ariaFanStep: "Stopień chłodzenia wentylatora {{device}}",
    boardInfo: "Informacje o płycie",
    boardIp: "Adres IP płyty",
    healthUptime: "Czas pracy",
    healthLoad: "Obciążenie",
    healthMemory: "Pamięć",
    healthTemperatureTerm: "Temperatura",
    healthNandFree: "{{available}} z {{total}} bloków kasowania wolnych",
    healthNandFreeBytes: "{{size}} wolne",
    healthNandBad: "{{blocks}} uszkodzonych",
    healthClock: "Zegar",
    healthClockSynced: "zsynchronizowany",
    healthClockNotSynced: "niezsynchronizowany",
    healthClockUnknown: "stan synchronizacji nieznany",
    healthAbsent: "nie wykryto",
    healthUnavailable: "Ten demon BMC nie zgłasza kondycji płyty.",
    ariaMemoryUtilization: "Wykorzystanie pamięci",
    fanDuty: "{{value}} % wypełnienia",
    fanDutyNote:
      "Wypełnienie to moc wentylatora, według tabeli poziomów samej płyty. Płyta bez tabeli pokazuje zamiast tego bieg.",
  },
  network: {
    networkInterfaces: "Interfejsy sieciowe",
    interface: "Interfejs",
    ipAddress: "Adres IP",
    macAddress: "Adres MAC",
    resetSwitchButton: "Zresetuj układ przełącznika",
    resetSwitchConfirm:
      "To resetuje układ przełącznika na płycie, nie adres BMC. Każdy port na chwilę pada: moduły obliczeniowe tracą łącze na kilka sekund, a BMC może również.",
    resetNetworkSuccess: "Reset sieci powiódł się.",
    switchPortUp: "połączony",
    switchPortDown: "rozłączony",
    switchPortAbsent: "nie wykryto",
    switchPortDuplexHalf: "półdupleks",
    switchNotProbed: "Nie wykryto portów przełącznika",
    switchNotProbedDescription:
      "Sterownik przełącznika BMC nie wykrył portów oznaczonych poniżej. Moduł obliczeniowy za niewykrytym portem węzła nie ma żadnej sieci, podczas gdy sam BMC pozostaje osiągalny, więc nic innego na tej stronie nie będzie wyglądać źle.",
    switchNoPorts:
      "BMC nie zgłosił żadnych portów przełącznika. Sterownik przełącznika nie działa, co odcina wszystkie moduły obliczeniowe od sieci, podczas gdy sam BMC pozostaje osiągalny.",
    switchPortsUnavailable:
      "Ten demon BMC nie zgłasza stanu portów przełącznika.",
  },
  nodes: {
    powerOnTimeTerm: "Czas włączenia",
    flashNode: "Wgraj…",
    restartButton: "Uruchom ponownie",
    openConsole: "Otwórz konsolę",
    moreActions: "Więcej działań",
    editButton: "Edytuj",
    saveButton: "Zapisz",
    ariaNodePowerToggle: "Przełącz zasilanie węzła {{nodeId}}",
    node: "Węzeł {{nodeId}}",
    module: "Moduł {{moduleId}}",
    nodeName: "Nazwa węzła",
    moduleName: "Nazwa modułu",
    consoleSpeed: "Szybkość konsoli",
    baudDefault: "domyślna",
    consoleSpeedHint:
      "Szybkość portu szeregowego tego węzła. Musi zgadzać się z tą, której używa system modułu.",
    powerManagement: "Zarządzanie zasilaniem",
    nodeOn: "Węzeł {{nodeId}} został włączony.",
    nodeOff: "Węzeł {{nodeId}} został wyłączony.",
    nodeRestarted: "Węzeł {{nodeId}} został ponownie uruchomiony.",
    pmError: "Błąd podczas zmiany stanu węzła.",
    powerFailed: "Zasilanie węzła nie zostało zmienione",
    saveFailed: "Dane węzłów nie zostały zapisane",
    persistSuccess: "Informacje o węzłach zostały zapisane.",
    powerOffConfirmTitle: "Wyłączyć Węzeł {{nodeId}}?",
    powerOnConfirmTitle: "Włączyć Węzeł {{nodeId}}?",
    resetConfirmTitle: "Zresetować Węzeł {{nodeId}}?",
    powerOffConfirmDescription:
      "To wyłączy Węzeł {{nodeId}}. Wszystkie uruchomione procesy zostaną zakończone.",
    powerOnConfirmDescription: "To uruchomi Węzeł {{nodeId}}.",
    resetConfirmDescription:
      "To wymusi restart Węzła {{nodeId}}. Wszystkie niezapisane dane zostaną utracone.",
    dontAskAgain: "Nie pytaj ponownie o operacje zasilania węzłów",
    powerOnFor: "włączony {{duration}} temu",
    powerOff: "wyłączony",
    powerOnUnreadable: "czas włączenia nieczytelny",
    linkUp: "łącze aktywne",
    linkDown: "brak łącza",
    linkAbsent: "port przełącznika nie wykryty",
    usbBootArmed: "uzbrojony do rozruchu z USB — nie uruchomi się z eMMC",
    usbBootArmedNote:
      "Pin rozruchu USB tego modułu jest aktywny, więc przy następnym restarcie moduł pozostanie cichy; ustaw jego tryb USB na Urządzenie, aby to wyłączyć.",
    powerOnTimeNote:
      "Czas włączenia to znacznik, który BMC zapisuje przy włączaniu węzła, a nie odpytanie działającego modułu, i jest mierzony względem zegara tej przeglądarki.",
  },
  connection: {
    rebooting:
      "Płyta się restartuje. Zwykle trwa to około {{expected}} sekund; jak dotąd {{elapsed}}. Strona wróci sama.",
    rebootingOverdue:
      "Płyta restartuje się już {{elapsed}} sekund, dłużej niż zwykle. Czekamy dalej; strona wróci sama, gdy płyta odpowie.",
    lost: "Płyta przestała odpowiadać {{elapsed}} sekund temu, a nic tutaj o to nie prosiło. Strona nadal próbuje i wróci sama.",
    cameBack: "Płyta wróciła po {{seconds}} sekundach.",
  },
  rebootNodes: {
    modalKeep:
      "BMC uruchamia się ponownie. Węzły działają dalej, ale na około pół minuty tracą sieć. Ta strona, API i konsole znikają na ten sam czas.",
    modal24:
      "BMC uruchamia się ponownie. Węzły na około pół minuty tracą sieć, a ta strona, API i konsole znikają na ten sam czas. Z firmware v2.65.0 lub nowszym węzły zwykle zachowują zasilanie, ale w Turing Pi 2 v2.4 nie jest to pewne. Wyłącz je najpierw, jeśli utrata zasilania mogłaby zaszkodzić.",
    modalUnknown:
      "BMC uruchamia się ponownie. Węzły na około pół minuty tracą sieć, a ta strona, API i konsole znikają na ten sam czas. W Turing Pi 2 v2.5 węzły zachowują zasilanie. W v2.4 nie jest to pewne, więc wyłącz je najpierw, jeśli utrata zasilania mogłaby zaszkodzić.",
    noteKeep:
      "Podczas restartu BMC węzły działają dalej, ale na około pół minuty tracą sieć.",
    note24:
      "Restart BMC odcina węzły od sieci na około pół minuty. Z firmware v2.65.0 lub nowszym zwykle zachowują zasilanie, ale w Turing Pi 2 v2.4 nie jest to pewne; wyłącz je najpierw, jeśli utrata zasilania mogłaby zaszkodzić.",
    noteUnknown:
      "Restart BMC odcina węzły od sieci na około pół minuty. W Turing Pi 2 v2.5 zachowują zasilanie; w v2.4 nie jest to pewne, więc wyłącz je najpierw, jeśli utrata zasilania mogłaby zaszkodzić.",
    upgradeKeep:
      "BMC uruchomi się ponownie i wystartuje przygotowany obraz. Węzły działają dalej, ale na około pół minuty tracą sieć. Jeśli nowy obraz nie wstanie poprawnie, płyta wróci do obecnego.",
    upgrade24:
      "BMC uruchomi się ponownie i wystartuje przygotowany obraz. Węzły na około pół minuty tracą sieć. Z firmware v2.65.0 lub nowszym zwykle zachowują zasilanie, ale w Turing Pi 2 v2.4 nie jest to pewne. Wyłącz je najpierw, jeśli utrata zasilania mogłaby zaszkodzić. Jeśli nowy obraz nie wstanie poprawnie, płyta wróci do obecnego.",
    upgradeUnknown:
      "BMC uruchomi się ponownie i wystartuje przygotowany obraz. Węzły na około pół minuty tracą sieć. W Turing Pi 2 v2.5 zachowują zasilanie. W v2.4 nie jest to pewne, więc wyłącz je najpierw, jeśli utrata zasilania mogłaby zaszkodzić. Jeśli nowy obraz nie wstanie poprawnie, płyta wróci do obecnego.",
  },
  storage: {
    unmounted:
      "Nie udało się zamontować pamięci ustawień. Płyta działa na ustawieniach fabrycznych, a nic, co zmienisz – łącznie z hasłem – nie przetrwa restartu.",
    keyhold:
      "Przy włączeniu zażądano trybu awaryjnego (KEY1). Zapisane ustawienia nie są wczytywane; uruchom ponownie bez przytrzymywania KEY1, aby ich użyć.",
    details: "Szczegóły",
    knownFaults: "Znane usterki i ich znaczenie",
    rebootFirst:
      "Zwykły restart może wystarczyć, jeśli usterka była przejściowa; spróbuj go najpierw. Jeśli komunikat wróci, napraw pamięć.",
    repairButton: "Napraw pamięć ustawień",
    rebooting: "Restartowanie…",
    repairTitle: "Usunąć zapisane ustawienia i naprawić pamięć?",
    repairRemoves:
      "Spowoduje to usunięcie woluminu ustawień, którego nie udało się zamontować, i restart BMC. Płyta wróci z ustawieniami fabrycznymi (hasło turing).",
    repairErases:
      "Ustawienia zapisane na tym woluminie – konfiguracja sieci, certyfikaty, nazwy węzłów i dane aplikacji – zostaną trwale usunięte i nie będzie można ich odzyskać. Teraz się nie wczytują, ale wciąż tam są, dopóki tego nie zrobisz.",
    repairTryReboot:
      "Montowanie mogło zawieść tylko ten jeden raz, więc najpierw spróbuj zwykłego restartu. Naprawiaj tylko wtedy, gdy komunikat wróci.",
    repairStarted: "Wolumin ustawień jest usuwany, a płyta się restartuje.",
    repairFailed: "Nie udało się naprawić pamięci ustawień",
  },
  addressCard: {
    title: "Adres IP",
    mode: "Tryb adresu",
    static: "Statyczny",
    addressLabel: "Adres / prefiks",
    gatewayLabel: "Brama",
    dnsLabel: "Serwery DNS, rozdzielone przecinkami",
    searchLabel: "Domena wyszukiwania",
    incomplete: "Wpisz adres z prefiksem, np. 192.168.1.20/24.",
    cannotCheck: "Nie udało się zapytać płyty o ten adres.",
    apply: "Zastosuj",
    tryIt: "Wypróbuj",
    windowLabel: "Potwierdź w ciągu",
    discard: "odrzuć zmiany",
    tryItNote:
      "Wypróbuj ustawia adres na płycie i samo go cofa, chyba że potwierdzisz — z tej strony, otwartej ponownie pod nowym adresem.",
    applyWarning:
      "To zmienia adres, pod którym docierasz do płyty. Ta strona przestanie tu odpowiadać. Otwórz ją pod nowym adresem i potwierdź w ciągu {{seconds}} sekund, inaczej płyta sama przywróci stary adres.",
    applied: "Zastosowano, jeszcze nie zachowano",
    appliedNote:
      "Otwórz tę stronę pod nowym adresem i potwierdź, zanim minie czas, inaczej zmiana się cofnie.",
    applyFailed: "Adres nie został zastosowany",
    pendingTitle: "{{address}} czeka na potwierdzenie",
    pendingNoClock: "Czas biegnie.",
    countdown: "Zostało {{seconds}} sekund na potwierdzenie.",
    tryingNow:
      "Próbujesz. Nic nie zostanie zachowane, dopóki nie potwierdzisz.",
    confirm: "Zachowaj",
    confirmed: "Zachowano. Po restarcie płyta wraca do tego.",
    confirmFailed: "Adres nie został zachowany",
    revertNow: "Przywróć stary teraz",
    confirmFromThere:
      "Potwierdzenie liczy się tylko wtedy, gdy dotrze pod nowy adres — ta strona, otwarta tam. Z powłoki na płycie niczego nie dowodzi i jest odrzucane.",
    wasReverted: "Zmiana z {{at}} została cofnięta, bo jej nie potwierdzono.",
    applyFailedRevert:
      "Zmiany z {{at}} nie udało się zastosować; poprzedni adres przywrócono od razu.",
    fileUnreadable:
      "Pliku interfaces płyty nie dało się odczytać. Potwierdzona zmiana zastąpi cały plik i zachowa jego kopię jako /etc/network/interfaces.hand-written.<czas>.",
    fileHandEdited:
      "Plik interfaces płyty został napisany ręcznie. Potwierdzona zmiana zastąpi cały plik i zachowa jego kopię jako /etc/network/interfaces.hand-written.<czas>.",
    fileKept: "Poprzedni plik zachowano jako {{path}}.",
    replaceTitle: "Zastąpić plik interfaces?",
    replaceWarning:
      "Plik interfaces płyty został napisany ręcznie. Potwierdzona zmiana zastąpi cały plik; kopia zostanie jako /etc/network/interfaces.hand-written.<czas>.",
    revertFailed: "Nie przywrócono poprzedniego adresu",
    noBridgeTitle: "Ta płyta nie ma mostu {{name}}",
    noBridgeBody:
      "Ta strona zarządza tylko mostem {{name}}, więc jest tu tylko do odczytu. Poniżej lista interfejsów płyty. Zmień je przez SSH albo przywróć domyślny układ z {{name}}.",
    defaultRoute: "trasa domyślna",
    noAddress: "brak adresu",
  },
  metrics: {
    portSettings: "Porty / VLAN",
    linkSpeedFor: "Prędkość łącza dla {{port}}",
    autoSpeed: "Automatyczna",
    traffic: "Ruch sieciowy",
    errors: "Błędy i odrzucenia",
    macs: "Tabela MAC",
    vlans: "VLAN-y",
    ingress: "Odbiór",
    egress: "Wysyłanie",
    packets: "Pakiety",
    bytes: "Ilość danych",
    rxErrors: "Błędy RX",
    txErrors: "Błędy TX",
    crc: "Błędy CRC",
    rxDrops: "Odrzucenia RX",
    txDrops: "Odrzucenia TX",
    collisions: "Kolizje",
    changes: "Zmiany łącza",
    port: "Port",
    all: "Wszystkie porty",
    search: "Szukaj adresu MAC",
    empty: "Brak pasujących wpisów",
    loading: "Ładowanie statystyk …",
    unavailable: "Statystyki niedostępne. Spróbuj ponownie.",
    idle: "Brak łącza",
    rate: "Mbit/s",
    flowScale:
      "Grubość linii pokazuje sumę pobierania i wysyłania na porcie. Przełącznik sumuje ruch przychodzący na wszystkich portach, również między węzłami.",
    flow: "Przepływ danych",
    perspective:
      "RX = pobieranie, TX = wysyłanie. Dla węzłów z perspektywy węzła, dla portów GE z perspektywy przełącznika.",
    counters:
      "Z perspektywy przełącznika · Liczniki całkowite dla portu. Błędy CRC są zawarte w błędach RX. Odrzucenia są liczone osobno. Jeśli Twój własny przełącznik wysyła pakiety LLDP, liczba odrzuceń RX na GE0 i GE1 rośnie o jeden mniej więcej co 30 sekund. To nieszkodliwe.",
    learned:
      "Nauczone adresy unicast. Wpisy mogą zniknąć po okresie bezczynności.",
    bond: "Uplink",
    independent: "Niezależne porty",
    backup: "Active Backup",
    activePort: "Aktywny port",
    refresh: "Odśwież",
    totals: "Łącznie",
    latest: "Ostatni pomiar",
    link: "Łącze",
    filter: "Filtruj według portu",
    history: "Historia",
    noData: "Brak danych",
    node: "Węzeł",
    qos: "QoS i limity",
    intoSwitch: "Do przełącznika (Mbit/s)",
    outOfSwitch: "Z przełącznika (Mbit/s)",
    qosDirections:
      "Do przełącznika trafia to, co wysyła węzeł, oraz to, co przychodzi z Twojej sieci przez GE0 i GE1. Z przełącznika to kierunek odwrotny.",
    trialElsewhere: "Zmiana w „{{tab}}” czeka na potwierdzenie.",
    showTrial: "Pokaż",
    refreshFailed:
      "Odświeżanie nie powiodło się. Widoczne są ostatnie znane wartości.",
    macsTruncated:
      "Tabela i wyszukiwanie obejmują tylko pierwsze 512 poznanych adresów.",
    qosChanged:
      "Ustawienia QoS zmieniły się podczas edycji. Sprawdź bieżące limity przed zastosowaniem zmian.",
    qosDiscard: "Odrzuć wersję roboczą i wczytaj bieżące limity",
    qosExpired:
      "Test QoS wygasł lub został zastąpiony. Sprawdź bieżące limity.",
    qosConflict:
      "Inna zmiana sieci oczekuje na zatwierdzenie lub test się zmienił. Sprawdź stan i spróbuj ponownie.",
    priority: "Priorytet",
    qosUnsupported: "Limity QoS nie są jeszcze obsługiwane.",
    qosUnavailable: "Dane QoS niedostępne.",
    qosPending: "Test QoS trwa ({{seconds}}s).",
    unlimited: "Bez limitu",
    qosHint: "Priorytet 7 jest najwyższy.",
    qosPauseWarning:
      "Jeśli węzeł stale wysyła dane powyżej limitu, ramki pauzy z przełącznika mogą zablokować łącze. Dotyczy to zwłaszcza ciągłego ruchu UDP. TCP zwykle dostosowuje szybkość wysyłania. Jeśli łącze staje się niestabilne, usuń limit lub wyłącz ramki pauzy na danym węźle za pomocą poniższego polecenia.",
    qosLowUplinkWarning:
      "Limit poniżej 10 Mbit/s na GE0 lub GE1 może odciąć zdalny dostęp do BMC. Zero oznacza brak limitu.",
    qosLowUplinkAccept:
      "Rozumiem ryzyko i chcę przetestować ten niski limit łącza.",
  },
  switchConfig: {
    title: "Przełącznik",
    badgeFilteringOn: "Filtrowanie VLAN wł.",
    badgeFilteringOff: "Filtrowanie VLAN wył.",
    badgeStpOn: "STP wł.",
    badgeStpOff: "STP wył.",
    badgeLagOn: "LACP wł.",
    oneNetwork:
      "Wszystkie porty dzielą jedną sieć. Kolumny VLAN działają po włączeniu filtrowania.",
    link: "Łącze",
    traffic: "Ruch",
    untaggedOn: "VLAN bez tagu na {{port}}",
    taggedOn: "VLAN-y z tagiem na {{port}}",
    none: "brak",
    bmcUntaggedOnly:
      "Ta płyta czyta tylko ramki bez tagu, więc tag tutaj byłby ruchem, którego nie widzi.",
    startFrom: "Zacznij od",
    filtering:
      "Patrz na VLAN-y (wyłączone oznacza jedną płaską sieć, cokolwiek mówi tabela)",
    spanningTree:
      "Spanning tree, aby dwa łącza nadrzędne do tej samej sieci nie utworzyły pętli",
    names: "Nazwy tych VLAN-ów",
    unnamed: "bez nazwy",
    notNumbers: "Coś w tabeli nie jest numerem VLAN.",
    cannotCheck:
      "Ta płyta nie potrafi sprawdzić konfiguracji przed zastosowaniem.",
    windowLabel: "Potwierdź w ciągu",
    confirmFromHere:
      "Potwierdź z przeglądarki lub maszyny, którą docierasz do tej płyty — to jest dowód. Potwierdzenie wysłane z powłoki na samej płycie niczego nie dowodzi i płyta je odrzuci.",
    untagged: "Bez znacznika",
    tagged: "Ze znacznikiem",
    thisBoard: "ta płyta",
    lacpUplink: "Uplink LACP",
    bondSlave: "slave bonda",
    backupHint:
      "Podczas uruchamiania preferowany jest ge0. Przełącznik przekazuje ruch przez jeden port. Po przełączeniu ge1 pozostaje aktywny do awarii jego łącza.",
    bondSlaveHint:
      "Przypisz sieci VLAN do bond0. Porty ge0 i ge1 nie mają własnych sieci VLAN.",
    lacpShort: "Uplink LACP (bond0)",
    lacp: "Łączy ge0 i ge1 w jedno łącze 802.3ad. Przełącznik po drugiej stronie musi mieć LACP na obu portach. Wyłączone: dwa niezależne uplinki.",
    handWritten:
      "Plik sieciowy płyty (/etc/network/interfaces) został napisany ręcznie, a {{mode}} wymaga w nim bond0, aby po restarcie można było podnieść bond. Potwierdzona zmiana {{mode}} zastępuje cały plik i zachowuje kopię jako /etc/network/interfaces.hand-written.<czas>. Albo zostaw {{mode}} wyłączone i zachowaj swój plik.",
    replaceHandWritten: "Zastąp mój ręcznie napisany plik sieciowy",
    bondExists:
      "bond0 już istnieje na tej płycie, a płyta go nie utworzyła (ręcznie napisany plik sieciowy lub wcześniejsze uruchomienie). Ponowne utworzenie by się nie powiodło, więc nic nie zmieniono. Usuń bond0 albo zarządzaj nim dalej ręcznie i użyj niezależnych uplinków.",
    spanningTreeLag:
      "Spanning Tree jest wyłączone, ponieważ bond0 jest jednym łączem logicznym.",
    apply: "Zastosuj",
    applyWarning:
      "To zmienia przełącznik, przez który jesteś połączony. Zmiana zostanie zastosowana, ale NIE zachowana: jeśli ta strona nie dosięgnie płyty w ciągu około {{seconds}} sekund, płyta sama przywróci poprzednią konfigurację. Wtedy nic nie jest zepsute — odśwież i spróbuj ponownie.",
    applied: "Zastosowano, jeszcze nie zachowano.",
    appliedNote: "Potwierdź przed końcem okna, inaczej wróci do poprzedniej.",
    applyFailed: "Konfiguracja nie została zastosowana",
    pendingTitle: "Zmiana czeka na potwierdzenie",
    waitingForUplink:
      "Odliczanie się nie zaczęło: łącze jeszcze nie przekazuje ruchu. Spanning tree najpierw wstrzymuje port na własne opóźnienie.",
    countdown: "Pozostało {{seconds}} s na potwierdzenie.",
    confirm: "Zachowaj",
    confirmed: "Zachowano. Restart wróci teraz do tego stanu.",
    confirmFailed: "Zmiana nie została zachowana",
    revertNow: "Przywróć poprzednią teraz",
    revertFailed: "Poprzednia konfiguracja nie została przywrócona",
    wasReverted:
      "Twoja zmiana z {{at}} została cofnięta, bo nie potwierdzono jej na czas.",
    oneAtATime:
      "Potwierdź lub cofnij oczekującą zmianę przed zastosowaniem kolejnej.",
    edit: "Edytuj",
    filteringShort: "Filtrowanie VLAN",
    filteringOnNote: "Każdy port widzi tylko VLAN-y przypisane do niego.",
    presetPlaceholder: "Zacznij od szablonu…",
  },
  console: {
    inputTerm: "Pisanie tutaj",
    header: "Konsola szeregowa",
    nodeSelect: "Węzeł",
    readerTask: "Zadanie odczytu",
    readerRunning: "działa",
    readerInitialized: "nieuruchomione",
    readerStopped: "zatrzymane",
    readerUnknown: "nie zgłoszono",
    readerUnavailable:
      "Ten demon BMC nie zgłasza stanu odczytu portu szeregowego.",
    readerNote:
      "To jest stan zadania odczytu UART w samym demonie, a nie stan modułu. Moduł wyłączony albo uruchomiony i milczący ma zadanie odczytu w tym samym stanie co moduł w trakcie startu.",
    stateConnecting: "łączenie",
    stateOpen: "połączono",
    stateClosed: "zamknięte",
    stateFailed: "brak połączenia",
    negotiated: "jako {{protocol}}",
    closeCode: "kod zamknięcia {{code}}",
    closeCodeReason: "kod zamknięcia {{code}}: {{reason}}",
    reconnectButton: "Połącz ponownie",
    clearButton: "Wyczyść",
    redrawButton: "Odśwież ekran",
    noSession:
      "Brak tokenu sesji, którym można uwierzytelnić konsolę. Wyloguj się i zaloguj ponownie.",
    failed: {
      certificate:
        "Przeglądarka nie ufa certyfikatowi tej płyty. Reszta strony działa, ponieważ zaakceptowano ostrzeżenie, a to nie obejmuje WebSocketu \u2014 a konsola nim właśnie jest. Dwa rozwiązania: zaufaj urzędowi certyfikacji płyty w przeglądarce albo połącz się z płytą przez flotę, gdzie TLS kończy się na certyfikacie już zaufanym.",
      session:
        "Płyta odrzuciła tę sesję. Zaloguj się ponownie; konsolę odrzucono z tego samego powodu co wszystko inne na tej stronie.",
      daemon:
        "Demon tej płyty jest zbyt stary, aby obsłużyć konsolę. Zaktualizuj oprogramowanie układowe, a konsola zadziała; certyfikat i sesja są w porządku.",
      unreachable:
        "Płyta w ogóle nie odpowiedziała, więc problemem nie jest konsola. Może się restartować albo być poza siecią.",
    },
    failedHint:
      "Przeglądarka nie podaje, dlaczego uzgadnianie WebSocket się nie powiodło; wszystkie przyczyny docierają tu jako zamknięcie bez powodu. Jeśli reszta strony działa, zwykle chodzi o certyfikat płyty: przeglądarka nie otworzy WebSocketu do certyfikatu, któremu nie ufa, a zaakceptowanie ostrzeżenia NIE obejmuje tego połączenia. Zaufaj urzędowi certyfikacji płyty albo użyj floty, gdzie TLS kończy się na certyfikacie już zaufanym. Pozostałe dwie przyczyny to odrzucony token sesji i zbyt stary demon.",
    inputNote:
      "Klawisze trafiają do modułu dokładnie tak, jak je wpisano, w tym Ctrl-C, Tab i strzałki. Zapis przez HTTP poniżej zawsze dodaje koniec linii, więc nie może ich wysłać: używaj go w skryptach, nie przy monicie rozruchu.",
    ariaTerminal: "Konsola szeregowa węzła {{nodeId}}",
    restTitle: "Alternatywa liniowa",
    restIntro: "Ten sam UART jest dostępny przez zwykły HTTP, bez WebSocketu:",
    restRead: "zwraca cały 16-KiB bufor węzła.",
    restWrite: "zapisuje jedną linię.",
    localIntro:
      "Na samym BMC /dev/ttyNodeN to wspólna konsola węzła, gdzie N to numer węzła (od 1 do 4). Pokazuje dokładnie to, co ta strona, a lokalne narzędzie może do niej pisać:",
    localSpeed:
      "Szybkość ustawia się w ustawieniach węzła (Sterowanie zasilaniem, Edytuj), a nie w narzędziu.",
    wrongSpeed:
      "To wygląda na złą szybkość konsoli. RK1 używa 1500000, CM4 i większość pozostałych 115200.",
    wrongSpeedNow: "Ten węzeł jest ustawiony na {{baud}} baud.",
    wrongSpeedHow:
      "Ustaw szybkość konsoli węzła {{nodeId}} w sekcji Sterowanie zasilaniem, Edytuj.",
    wrongSpeedAction: "Otwórz Sterowanie zasilaniem",
    speedChange: "zmień",
  },
  usb: {
    header: "Trasa USB",
    modeSelect: "Tryb USB",
    nodeSelect: "Podłączony węzeł",
    submitButton: "Zmień",
    changeSuccessTitle: "Tryb USB zmieniony",
    changeSuccessMessage: "Tryb USB został pomyślnie zmieniony.",
    changeFailedTitle: "Zmiana trybu USB nie powiodła się",
    mode: {
      definitionsTitle: "Definicje trybu USB",
      usageWord: "Zastosowanie",
      hostDefinition: "Włącza zasilanie portu USB_OTG.",
      hostUsage:
        "Użyj, gdy chcesz podłączyć urządzenia USB (np. klawiaturę, mysz, dysk USB itp.) przez port USB_OTG do obsługiwanych modułów.",
      device: "Urządzenie",
      deviceDefinition: "Tryb domyślny. Wyłącza zasilanie USB_OTG.",
      deviceUsage: "Użyj w każdym innym przypadku.",
      flashDefinition:
        "Przełącza moduł w tryb flashowania i ustawia USB_OTG w tryb urządzenia.",
      flashUsage: "Użyj do flashowania modułu przez port USB_OTG.",
      usbNode1: "Tryb kompatybilności USB-A dla Węzła 1",
      usbNode1Definition:
        "Wybranie tej opcji powoduje przekierowanie głównego interfejsu USB Węzła 1 do portu USB-A. Niektóre moduły, takie jak Raspberry Pi CM4, nie mają interfejsu dodatkowego i dlatego nie będą działać.",
      usbNode1Usage:
        "Użyj tej opcji, jeśli urządzenia USB nie są wykrywane po podłączeniu.",
    },
  },
  firmwareUpgrade: {
    showFewer: "pokaż mniej",
    releaseNotes: "Opis",
    parkButton: "Wyślij na kartę SD",
    parkModalTitle: "Wysłać ten obraz na kartę?",
    parkModalDescription:
      "Obraz zostanie zapisany na karcie SD i nic więcej: bez restartu i bez przygotowywania. Pojawi się na liście powyżej i można go zainstalować jak każdą inną wersję.",
    statusUpdateInstall: "Zainstaluj {{version}}",
    checkingStale:
      "Sprawdzanie wciąż trwa – lista może być nieaktualna. Odśwież stronę później.",
    confirmFrom: "Instalacja ze źródła {{source}} ({{repo}}).",
    statusUpdateNoSource:
      "Żadne skonfigurowane źródło nie wskazuje {{repo}}, więc nie można tego tu zainstalować.",
    confirmNotListed:
      "Lista poniżej nie zawiera jeszcze tej wersji. Płytka pobierze ją bezpośrednio z {{source}}.",
    directButton: "Wyślij i zainstaluj",
    directModalTitle: "Zainstalować ten obraz?",
    directModalDescription:
      "Obraz zostanie zapisany w wolnym slocie i przygotowany do następnego uruchomienia. Nic się nie zmieni do czasu restartu. Jeśli aktualizacja jest już przygotowana, płytka odmówi.",
    directNoCard:
      "Ta płytka nie ma używalnej karty SD, więc obrazu nie można zachować na później. Zostanie zainstalowany od razu: zapisany w wolnym slocie i przygotowany do następnego uruchomienia. Nic się nie zmieni do czasu restartu.",
    installDirectly: "Zainstaluj bezpośrednio",
    dismiss: "Zamknij",
    successStaged: "Obraz przygotowany do następnego uruchomienia",
    successStagedMessage:
      "Nic się nie zmieni do czasu restartu; przycisk restartu jest w panelu powyżej.",
    rebootToApply: "Uruchom ponownie, aby zastosować",
    firmwareSlots: "Sloty firmware",
    promotionPassed: "Zaliczono",
    promotionRolledBack: "Przywrócono",
    promotionUnknown: "Zapisano",
    statusCurrent: "Aktualne",
    statusUpdate: "Dostępna aktualizacja · {{version}}",
    uploadButton: "Wgraj .tpu",
    sourcesButton: "Źródła",
    colVersion: "Wersja",
    colSource: "Źródło",
    colChecksum: "Suma kontrolna",
    showAllVersions: "Pokaż wszystkie wersje ({{count}})",
    slotNothingStaged: "nic nie przygotowano",
    slotRunning: "Uruchomiony",
    slotRollback: "Wycofanie",
    slotVersionUnreadable: "wersja nieczytelna",
    slotMissing: "nie zgłoszono",
    slotNextboot: "Następny rozruch",
    slotStagedUnknown: "nie udało się odczytać",
    slotStagedTitle: "Aktualizacja jest przygotowana",
    slotStagedDescription:
      "Następny restart uruchomi drugi slot. Do tego czasu płyta pracuje na firmwarze wymienionym poniżej.",
    slotStagedDescriptionNamed:
      "Następny restart uruchomi {{version}}. Do tego czasu płyta działa na oprogramowaniu wymienionym poniżej.",
    slotStagedUnnamed: "zapisana bez nazwy",
    checking: "sprawdzanie źródeł",
    keepPageOpen:
      "Zostaw tę stronę otwartą, dopóki nie pojawi się informacja, że aktualizacja jest przygotowana. Przeładowanie lub zamknięcie karty kończy żądanie, które niesie odpowiedź.",
    uploadCanClose:
      "Możesz zamknąć to okno; postęp pozostaje widoczny na stronie. Zostaw stronę otwartą do końca przesyłania.",
    installConfirm: "Zainstaluj",
    installDismiss: "Nie instaluj",
    updateStable: "Kanał stabilny",
    updateEdge: "Kanał edge",
    updateUnavailable:
      "nie udało się sprawdzić — płyta może nie mieć trasy do GitHuba",
    slotPromotion: "Ostatnia promocja",
    slotsUnavailable: "Ten demon BMC nie zgłasza slotów firmware.",
    slotsAbsent:
      "Ta płyta nie zgłasza układu firmware A/B, więc nie ma drugiego slotu ani niczego, do czego można by wrócić.",
    slotRollbackNote:
      "Wolumin wycofania nie jest zamontowany, więc jego wersji nie da się odczytać z działającego systemu. Nazwa woluminu i jego rozmiar to wszystko, co płyta o nim zgłasza.",
    slotPromotionNote:
      "Promocja to werdykt własnej kontroli rozruchowej płyty z ostatniego startu. Płyta, która nie przeszła kontroli i wróciła na poprzedni firmware, mówi o tym tutaj i nigdzie indziej.",
    fileInput: "Plik .tpu lub .tpu.xz",
    checksumPending: "Obliczanie SHA-256…",
    checksumFailed:
      "Nie udało się obliczyć SHA-256. Wpisz oczekiwaną sumę kontrolną lub zostaw pole puste, aby kontynuować bez niej.",
    shaInput: "SHA-256 (opcjonalnie)",
    checksumInvalid: "Wpisz sumę SHA-256 złożoną z 64 znaków szesnastkowych.",
    checksumMismatch: "Wpisana suma SHA-256 nie zgadza się z wybranym plikiem.",
    ariaProgress: "Postęp aktualizacji oprogramowania",
    uploading: "Przesyłanie oprogramowania BMC...",
    writing: "Zapisywanie oprogramowania do BMC...",
    success: "Obraz zapisany na karcie SD",
    successMessage:
      "Znajduje się teraz w sekcji Karta SD na liście wersji poniżej, skąd można go zainstalować.",
    uploadFailed: "Nie udało się przesłać oprogramowania BMC",
    writtenData: "Zapisano {{written}}",
    error: "Wystąpił błąd",
  },
  flashNode: {
    header: "Flashowanie węzła",
    nodeSelect: "Węzeł",
    fileInput: "Plik (zdalnie lub lokalnie)",
    shaInput: "SHA-256 (opcjonalnie)",
    skipCrc: "Pomiń CRC",
    submitButton: "Zainstaluj system",
    ariaProgress: "Postęp flashowania",
    flashModalTitle: "Zainstalować obraz systemu?",
    flashModalDescription: "Masz zamiar nadpisać nowy obraz na wybranym węźle.",
    uploading: "Przesyłanie obrazu do węzła {{nodeId}}...",
    flashing: "Flashowanie obrazu do węzła {{nodeId}}...",
    flashingCrc: "Sprawdzanie CRC i flashowanie obrazu do węzła {{nodeId}}...",
    transferRefused: "Obraz nie został przesłany",
    transferFailed: "Nie udało się przesłać obrazu do węzła {{nodeId}}",
    success: "Flashowanie zakończone pomyślnie",
    successMessage: "Obraz został pomyślnie sflashowany na węźle",
  },
  about: {
    boardModel: "Model płyty",
    boardSerial: "Numer seryjny płyty",
    hostname: "Nazwa hosta",
    firmwareVersion: "Wersja firmware’u",
    daemonVersion: "Wersja demona",
    unavailable: "wersja niedostępna",
    buildTime: "Czas kompilacji",
    buildVersion: "Wersja kompilacji",
    buildrootRelease: "Wydanie Buildroot",
    kernel: "Jądro Linux",
    apiVersion: "Wersja API",
    software: "Oprogramowanie",
    ariaCopy: "Kopiuj {{value}}",
    copied: "Skopiowano",
  },
  certificate: {
    ownCaNote:
      "Przeglądarka, która ufa Twojemu urzędowi certyfikacji, nie potrzebuje wyjątku, a konsola szeregowa działa.",
    ownCaGuide: "Jak to zrobić",
    sourceAcme:
      "Płytka dostała ten certyfikat z Twojego urzędu certyfikacji (CA) i sama go odnawia.",
    sourceAcmeOff:
      "Ten certyfikat pochodzi z Twojego CA. Automatyczne certyfikaty są teraz wyłączone, więc nikt go nie odnawia. Włącz je ponownie albo usuń certyfikat.",
    sourceReplaced:
      "Automatyczne certyfikaty zastąpią ten przesłany certyfikat certyfikatem z Twojego CA.",
    sourceWaiting:
      "Płytka używa własnego certyfikatu, dopóki Twoje CA nie przyśle nowego.",
    locked:
      "Automatyczne certyfikaty są włączone, więc nie można tu przesłać ani usunąć certyfikatu. Najpierw je wyłącz.",
  },
  acme: {
    title: "Automatyczne certyfikaty (ACME)",
    intro:
      "Płytka może pobierać certyfikat z Twojego własnego urzędu certyfikacji (CA) i sama go odnawiać.",
    port80: "CA musi mieć dostęp do tej płytki na porcie 80.",
    on: "Włączone",
    setUp: "Włącz automatyczne certyfikaty (ACME)",
    directory: "Adres CA",
    names: "Nazwy",
    hostName: "Nazwa hosta płytki",
    lastSuccess: "Ostatni sukces",
    lastAttempt: "Ostatnia próba",
    nextAttempt: "Następna próba",
    never: "Brak",
    asking: "Trwa pytanie do CA…",
    unplanned: "Termin jeszcze nie jest zaplanowany",
    afterClock: "Po ustawieniu zegara",
    clock:
      "Czekanie na zegar. Płytka pyta CA dopiero po ustawieniu swojego zegara.",
    lastError: "Ostatni błąd",
    readFailed:
      "Płytka nie podała stanu. Jeśli certyfikat właśnie się zmienił, odśwież tę stronę.",
    turnOn: "Włącz",
    change: "Zmień ustawienia",
    renew: "Odnów teraz",
    turnOff: "Wyłącz",
    turnOffTitle: "Wyłączyć automatyczne certyfikaty?",
    turnOffConfirm:
      "Obecny certyfikat pozostaje w użyciu, ale płytka nie będzie go już odnawiać. Płytka zapomni swoje konto w CA i klucz EAB.",
    onTitle: "Włącz automatyczne certyfikaty",
    editTitle: "Ustawienia automatycznych certyfikatów",
    urlField: "Adres katalogu CA",
    urlHint:
      "Płytka prosi o certyfikat dla klucza, którego już używa. Klucz, który płytka tworzy sama, to ECDSA P-384: CA, które dopuszcza tylko RSA, go odrzuci.",
    caField: "Certyfikat główny CA (tekst PEM)",
    caFile: "Wybierz plik",
    fileFailed: "Nie udało się odczytać pliku.",
    namesField: "Nazwy w certyfikacie",
    namesHint:
      "Nazwy DNS lub adresy IP, po jednej w wierszu. Puste pole oznacza nazwę hosta płytki.",
    eabLegend: "External Account Binding (EAB), tylko jeśli CA tego wymaga",
    eabKeep: "Zachowaj zapisany klucz (ID klucza {{id}})",
    eabReplace: "Wpisz nowy klucz",
    eabRemove: "Usuń zapisany klucz",
    keyId: "ID klucza",
    hmacKey: "Klucz HMAC",
    hmacHint: "Po zapisaniu płytka nigdy więcej nie pokaże tego klucza.",
    replace: "Tak, zastąp certyfikat przesłany na tę płytkę.",
    browserNote:
      "Przeglądarka, która nie ufa Twojemu CA, pokaże po zmianie ostrzeżenie. Najpierw dodaj certyfikat główny CA do przeglądarki.",
    save: "Zapisz zmiany",
    problems: {
      url: "Wpisz adres katalogu swojego CA.",
      ca: "Dodaj certyfikat główny swojego CA.",
      privateKey:
        "To był klucz prywatny. Nie został wysłany, a pole wyczyszczono. Dodaj tylko certyfikat.",
      eabHalf: "Wpisz ID klucza i klucz HMAC.",
      eabMoved:
        "Zapisany klucz należy do poprzedniego adresu CA. Wpisz nowy albo go usuń.",
      replace: "Zaznacz pole, aby zastąpić przesłany certyfikat.",
    },
    turnedOn: "Automatyczne certyfikaty są włączone.",
    saved: "Ustawienia zapisane.",
    saveFailed: "Ustawienia nie zostały zapisane",
    renewFailed: "Odnawianie nie zostało rozpoczęte",
    offFailed: "Automatyczne certyfikaty nie zostały wyłączone",
  },
  otlp: {
    title: "Eksport logów (OpenTelemetry)",
    intro: "Wysyłaj logi płytki na swój serwer logów przez OTLP/HTTP.",
    on: "Włączone",
    off: "Wyłączone",
    setUp: "Skonfiguruj eksport logów",
    change: "Zmień ustawienia",
    enable: "Wysyłaj logi",
    endpoint: "Adres (pełny URL)",
    exampleCollector: "OpenTelemetry Collector:",
    exampleVictoria: "VictoriaLogs:",
    secretsNote:
      "Sekrety wpisuj w nagłówku, nie w adresie: płytka pokazuje adres i zapisuje go w kopii zapasowej ustawień.",
    caField: "Certyfikat CA (tekst PEM)",
    caHint: "Opcjonalne. Puste pole oznacza listę CA płytki.",
    caStored: "Certyfikat jest zapisany.",
    caRemove: "Usuń certyfikat",
    caKeep: "Zachowaj zapisany certyfikat",
    caFile: "Wybierz plik",
    fileFailed: "Nie udało się odczytać pliku.",
    headers: "Nagłówki",
    headersStored: "Zapisane: {{names}}",
    headersKeep: "Zachowaj zapisane nagłówki",
    headersReplace: "Zastąp wszystkie",
    headersRemove: "Usuń je",
    headerName: "Nazwa",
    headerValue: "Wartość (tajna)",
    headerAdd: "Dodaj nagłówek",
    headerDrop: "Usuń nagłówek {{number}}",
    headerHint: "Po zapisaniu płytka nigdy więcej nie pokaże wartości.",
    headersDropped:
      "Serwer lub CA się zmieniły, więc płytka usunie zapisane nagłówki. Wpisz je ponownie.",
    plainText:
      "Przy http:// każdy po drodze w sieci może odczytać nagłówki. Jeśli możesz, użyj https://.",
    kernel: "Wysyłaj też komunikaty jądra",
    test: "Wyślij linię testową",
    testing: "Wysyłanie linii testowej…",
    testOk: "Serwer przyjął linię testową.",
    testBad: "Linia testowa nie została przyjęta.",
    testStatus: "Status HTTP: {{status}}",
    testBusy: "Płytka nie rozpoczęła testu. Być może jeden już trwa.",
    testFailed: "Test się nie odbył",
    waiting: "Oczekujące",
    sent: "Wysłane",
    dropped: "Odrzucone",
    lastSuccess: "Ostatni sukces",
    lastError: "Ostatni błąd",
    never: "Brak",
    readFailed: "Płytka nie podała stanu.",
    saved: "Zapisano ustawienia eksportu logów.",
    saveFailed: "Ustawienia nie zostały zapisane",
    changedMeanwhile:
      "Ustawienia zmieniły się w międzyczasie, więc nic nie zapisano. Wczytanie nowych ustawień zastąpi to, co tu wpisano.",
    loadNew: "Wczytaj nowe ustawienia",
    saveAnyway: "Zapisz mimo to",
    caOtherHost:
      "Zapisany certyfikat CA zostaje, a płytka nie ufa wtedy żadnemu innemu. Jeśli nowy serwer go nie używa, wybierz „Usuń certyfikat”.",
    problems: {
      url: "Wpisz pełny adres zaczynający się od http:// lub https://.",
      userInfo: "Usuń nazwę użytkownika i hasło z adresu. Wpisz je w nagłówku.",
      privateKey:
        "To był klucz prywatny. Nie został wysłany, a pole wyczyszczono. Dodaj tylko certyfikat.",
      headerHalf: "Wpisz nazwę i wartość nagłówka.",
      headerName: "Nazwa nagłówka nie ma spacji ani dwukropka.",
      headerTwice: "Każdej nazwy nagłówka można użyć tylko raz.",
    },
  },
  sshKeys: {
    title: "Klucze SSH",
    intro:
      "Klucz z tej listy loguje się przez SSH jako root i ma pełną kontrolę nad płytą.",
    tooOld:
      "Oprogramowanie tej płyty jest zbyt stare, aby zarządzać tu kluczami SSH. Zaktualizuj oprogramowanie.",
    noKeys: "Brak kluczy.",
    noComment: "Bez komentarza",
    bits: "{{bits}} bit",
    options: "opcje",
    optionsNote:
      "Wiersz zaczyna się od opcji, takich jak from= lub command=, które mogą ograniczać ten klucz.",
    certAuthority: "cert-authority",
    certAuthorityNote:
      "Ten klucz sam się nie loguje. Może to każdy podpisany nim certyfikat.",
    unreadable:
      "Wiersze pliku kluczy, których płyta nie potrafi odczytać: {{count}} (numery wierszy: {{numbers}}). Zostały wpisane ręcznie i pozostają bez zmian.",
    listFailed: "Nie udało się odczytać kluczy",
    add: "Dodaj klucz",
    addTitle: "Dodaj klucz SSH",
    field: "Klucz publiczny (jeden wiersz z pliku .pub)",
    chooseFile: "Wybierz plik .pub",
    submit: "Dodaj",
    emptyInput: "Wklej klucz publiczny lub wybierz plik .pub.",
    multiline: "To więcej niż jeden wiersz. Dodawaj po jednym kluczu.",
    privateKey:
      "To był klucz prywatny. Nie został wysłany, a pole wyczyszczono. Użyj pliku .pub.",
    fileFailed: "Nie udało się odczytać pliku.",
    added: "Dodano klucz.",
    already: "Ten klucz już tam był.",
    addFailed: "Dodawanie klucza: płyta zgłosiła problem",
    remove: "Usuń",
    removeNamed: "Usuń klucz {{name}}",
    removeTitle: "Usunąć ten klucz?",
    lastKey:
      "To ostatni klucz. Potem logowanie przez SSH będzie wymagać hasła.",
    lastReadableKey:
      "To ostatni klucz, który płyta potrafi odczytać. Jeśli żaden z nieczytelnych wierszy nie zawiera działającego klucza, logowanie przez SSH będzie potem wymagać hasła.",
    removed: "Usunięto klucz.",
    removeFailed: "Usuwanie klucza: płyta zgłosiła problem",
  },
  ui: {
    aboutThis: "O: {{subject}}",
    readMore: "Więcej",
    save: "Zapisz",
    cancel: "Anuluj",
    continue: "Kontynuuj",
    reboot: "Uruchom ponownie",
    selectPlaceholder: "Wybierz...",
    pageNotFound: "Nie znaleziono strony",
    backToHome: "Powrót do strony głównej",
    ariaPasswordVisibility: "Przełącz widoczność hasła",
    ariaUploadFile: "Prześlij plik",
    durationHours: "{{value}} godz",
    durationMinutes: "{{value}} min",
    staleBundle:
      "Interfejs został zaktualizowany. Odśwież stronę, aby użyć nowej wersji.",
    reloadPage: "Odśwież",
    requestFailed: "Zmiana nie została zastosowana",
    boardDidNotAnswer: "Płyta nie odpowiedziała",
    changeMayHaveApplied:
      "Zmiana mogła zostać zastosowana lub nie. Sprawdź aktualny stan, zanim spróbujesz ponownie.",
  },
  settings: {
    timeOffset: "odchylenie {{value}} {{unit}}",
  },
  // SSH keys and the password on several boards at once.
  fleetAccess: {
    title: "Klucze i hasło",
    intro:
      "Klucze SSH i hasło na wielu płytach naraz. Każda płyta odpowiada za siebie.",
    boards: "Płyty",
    boardsHint:
      "Zmiany trafiają do zaznaczonych płyt. Jeśli na niektórych się nie udadzą lub zostaną pominięte, zaznaczone zostają tylko one, aby druga próba dotyczyła tylko ich.",
    selectOne: "Zaznacz co najmniej jedną płytę.",
    notOnSelected: "Żadna zaznaczona płyta nie ma tego klucza.",
    noneAnswered:
      "Żadna płyta nie odpowiedziała. Być może logowanie wygasło: załaduj tę stronę ponownie.",
    selectAll: "Zaznacz wszystkie",
    selectNone: "Odznacz wszystkie",
    readAgain: "Odczytaj ponownie",
    running: "Trwa praca na płytach…",
    state: {
      loading: "odczyt…",
      ready: "gotowa",
      factory: "nadal z hasłem fabrycznym: można zmienić tylko hasło",
      tooOld: "oprogramowanie zbyt stare dla kluczy SSH",
      noAnswer: "brak odpowiedzi",
      failed: "nie udało się odczytać:",
      oldOrSignedOut:
        "oprogramowanie zbyt stare dla kluczy SSH lub logowanie wygasło",
      signedOut: "logowanie wygasło: załaduj tę stronę ponownie",
    },
    notCounted: "Kluczy tych płyt nie ma na liście: {{boards}}.",
    onBoards: "Na: {{boards}}",
    missingOn: "Brakuje na: {{boards}}",
    differs: "Płyty nie mają tej samej linii dla tego klucza.",
    addKey: "Dodaj do zaznaczonych płyt",
    passwordIntro:
      "Dla konta root każdej zaznaczonej płyty. To hasło strony WWW i SSH na każdej płycie. Po błędnych próbach płyta może przez jakiś czas odmawiać.",
    addResults: "Dodawanie klucza",
    removeResults: "Usuwanie klucza {{fingerprint}}",
    passwordResults: "Zmiana hasła",
    removeFrom: "Zostanie usunięty z: {{boards}}.",
    lastKeyOn:
      "To ostatni klucz na: {{boards}}. Potem logowanie tam przez SSH będzie wymagać hasła.",
    lastReadableKeyOn:
      "To ostatni możliwy do odczytania klucz na: {{boards}}. O ile nieczytelna linia nie zawiera tam działającego klucza, logowanie przez SSH będzie wymagać hasła.",
    result: {
      waiting: "oczekiwanie…",
      added: "gotowe: klucz dodany",
      removed: "gotowe: klucz usunięty",
      changed: "gotowe: hasło zmienione",
      already: "klucz już tam był",
      absent: "klucza tam nie było",
      absentAtRead: "klucza nie było na tej płycie, gdy ją odczytano",
      signedOut: "logowanie wygasło: załaduj tę stronę ponownie",
      noAnswer:
        "brak odpowiedzi. Zmiana MOGŁA zostać wykonana: sprawdź tę płytę przed kolejną próbą.",
      skipped: "pominięto: {{reason}}",
      refused: "odrzucono: {{message}}",
      retryAt: "Spróbuj ponownie po {{time}}.",
    },
    reason: {
      loading: "płyta była jeszcze odczytywana",
      noAnswer: "płyta nie odpowiedziała przy odczycie",
      factory: "płyta nadal ma hasło fabryczne",
      tooOld: "oprogramowanie jest zbyt stare",
      readFailed: "nie udało się odczytać płyty",
      oldOrSignedOut: "oprogramowanie jest zbyt stare lub logowanie wygasło",
      signedOut: "logowanie wygasło: załaduj tę stronę ponownie",
    },
  },
} satisfies OptionalTranslations;

export default translations;
