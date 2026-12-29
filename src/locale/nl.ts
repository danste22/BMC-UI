import { type OptionalTranslations } from "@/locale/en";

const translations = {
  navigation: {
    network: "Netwerk",
    security: "Beveiliging",
    powerControl: "Stroomregeling",
    flashNode: "Flash-node",
    // The sidebar's three headings.
    sectionSystem: "Systeem",
    sectionOther: "Overig",
    docs: "Documentatie",
    cooling: "Koeling",
    maintenance: "Onderhoud",
  },
  userNav: {
    language: "Taal",
    theme: "Thema",
    themeSystem: "Systeem",
    themeLight: "Licht",
    themeDark: "Donker",
    logout: "Uitloggen",
  },
  login: {
    header: "Inloggen",
    username: "Gebruikersnaam",
    password: "Wachtwoord",
    remember: "Onthoud mij",
    submit: "Inloggen",
    passwordChanged: "Wachtwoord gewijzigd. Log in met het nieuwe wachtwoord.",
    errorCredentials: "Ongeldige gebruikersnaam of wachtwoord",
    errorUnknown: "Er is een fout opgetreden. Probeer het later opnieuw.",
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
    unnamed: "Geen naam",
    stateOn: "Aan",
    stateOff: "Uit",
    poweredOnAgo: "{{duration}} geleden ingeschakeld",
    offSinceUnknown: "Uit sinds: niet gemeld",
    attnUpdate: "Firmware {{version}} is beschikbaar",
  },
  info: {
    fanAboveTrip: "boven {{celsius}} °C",
    bmcStorage: "BMC-opslag",
    ariaStorageUtilization: "Opslaggebruik",
    backupButton: "Back-up gebruikersgegevens",
    fanControl: "Ventilatorregeling",
    rebootButton: "Herstarten",
    reloadDaemonButton: "Daemon herladen",
    rebootModalTitle: "Wilt u opnieuw opstarten?",
    backupSuccess: "Back-upbestand succesvol gedownload.",
    backupFailed: "Back-up van gebruikersgegevens mislukt.",
    rebootSuccess: "De BMC wordt opnieuw opgestart...",
    rebootFailed: "BMC opnieuw opstarten mislukt",
    reloadDaemonSuccess: "De BMC-daemon wordt opnieuw geladen...",
    reloadDaemonFailed: "BMC-daemon herladen mislukt",
    thermalAbsent: "niet gedetecteerd",
    thermalUnavailable: "Deze BMC-daemon rapporteert geen boardtemperatuur.",
    thermalNoSensors:
      "Dit board rapporteert geen temperatuursensor, dus er is geen temperatuur te lezen.",
    thermalNoSensorsFan:
      "De ventilator draait op de laatst ingestelde waarde, zonder dat er iets geregeld wordt.",
    fanNone:
      "Dit board rapporteert geen ventilator die het kan regelen. Een ventilator op een 2-pins aansluiting krijgt constant 12 V: hij draait op volle snelheid en de BMC kan hem niet zien.",
    fanAutomatic: "automatisch",
    fanStep: "{{cur}} van {{max}}",
    fanStepLabel: "Stand {{cur}} van {{max}}",
    fanGovernorNote:
      "De kernel regelt deze ventilator op basis van de boardtemperatuur. Deze daemon kan hem niet pauzeren, dus een instelling hier wordt bij de volgende peiling van de regelaar, enkele seconden later, ongedaan gemaakt.",
    fanHeld: "regelaar gepauzeerd",
    fanModeAutomatic: "Automatisch",
    fanModeManual: "Handmatig",
    fanNotApplied: "De ventilatorinstelling is niet toegepast",
    fanTrips: "Ventilator schakelt op bij",
    thermalTrips: "Temperatuurdrempels",
    tripCritical: "{{celsius}} °C kritiek",
    fanOverrideOff:
      "Houd de ventilator op een zelfgekozen stand in plaats van hem door het board te laten regelen.",
    fanOverrideOn:
      "De regelaar is gepauzeerd. Deze ventilator houdt de hier ingestelde stand vast tot Overschrijven wordt uitgeschakeld of het board opnieuw opstart.",
    fanOverrideCeiling:
      "Komt het board boven {{celsius}} °C, dan geeft de daemon de ventilator uit zichzelf terug.",
    ariaFanOverride: "Regelaar voor ventilator {{device}} pauzeren",
    fanReverted:
      "Het board heeft {{device}} teruggezet naar {{cur}} van {{max}} nadat het op {{requested}} was gezet.",
    ariaFanStep: "Koelstand van ventilator {{device}}",
    boardInfo: "Boardinformatie",
    boardIp: "IP-adres",
    healthUptime: "Bedrijfstijd",
    healthLoad: "Belasting",
    healthMemory: "Geheugen",
    healthTemperatureTerm: "Temperatuur",
    healthNandFree: "{{available}} van {{total}} wisblokken vrij",
    healthNandFreeBytes: "{{size}} vrij",
    healthNandBad: "{{blocks}} defect",
    healthClock: "Klok",
    healthClockSynced: "gesynchroniseerd",
    healthClockNotSynced: "niet gesynchroniseerd",
    healthClockUnknown: "synchronisatiestatus onbekend",
    healthAbsent: "niet gedetecteerd",
    healthUnavailable: "Deze BMC-daemon meldt geen boardconditie.",
    ariaMemoryUtilization: "Geheugengebruik",
    fanDutyNote:
      "De duty is het vermogen van de ventilator, volgens de eigen standentabel van het board. Een board zonder tabel toont in plaats daarvan de stand.",
  },
  network: {
    networkInterfaces: "Netwerkinterfaces",
    ipAddress: "IP-adres",
    macAddress: "MAC-adres",
    resetSwitchButton: "Switch-chip resetten",
    resetSwitchConfirm:
      "Dit reset de switch-chip op het board, niet het adres van de BMC. Elke poort valt even weg: de rekenmodules verliezen enkele seconden hun verbinding, en de BMC mogelijk ook.",
    resetNetworkSuccess: "Netwerk succesvol gereset.",
    switchPortUp: "verbonden",
    switchPortDown: "niet verbonden",
    switchPortAbsent: "niet gedetecteerd",
    switchNotProbed: "Switchpoorten niet gedetecteerd",
    switchNotProbedDescription:
      "De switchdriver van de BMC heeft de hieronder gemarkeerde poorten niet gedetecteerd. Een computemodule achter een niet-gedetecteerde nodepoort heeft helemaal geen netwerk, terwijl de BMC zelf bereikbaar blijft, zodat niets anders op deze pagina verkeerd lijkt.",
    switchNoPorts:
      "De BMC heeft helemaal geen switchpoorten gerapporteerd. De switchdriver draait niet, waardoor elke computemodule van het netwerk is afgesneden terwijl de BMC zelf bereikbaar blijft.",
    switchPortsUnavailable:
      "Deze BMC-daemon rapporteert geen status van switchpoorten.",
  },
  nodes: {
    powerOnTimeTerm: "Inschakeltijd",
    flashNode: "Flashen…",
    restartButton: "Herstarten",
    openConsole: "Console openen",
    moreActions: "Meer acties",
    editButton: "Bewerken",
    saveButton: "Opslaan",
    ariaNodePowerToggle: "Stroomtoevoer van node {{nodeId}} in-/uitschakelen",
    nodeName: "Nodenaam",
    moduleName: "Modulenaam",
    consoleSpeed: "Consolesnelheid",
    baudDefault: "standaard",
    consoleSpeedHint:
      "De snelheid van de seriële poort van deze node. Ze moet overeenkomen met wat het systeem van de module gebruikt.",
    powerManagement: "Stroombeheer",
    nodeOn: "Node {{nodeId}} is ingeschakeld.",
    nodeOff: "Node {{nodeId}} is uitgeschakeld.",
    nodeRestarted: "Node {{nodeId}} is opnieuw gestart.",
    pmError: "Fout bij het wijzigen van de nodestatus.",
    powerFailed: "De voeding van de node is niet gewijzigd",
    saveFailed: "De nodegegevens zijn niet opgeslagen",
    persistSuccess: "Node-informatie opgeslagen.",
    powerOffConfirmTitle: "Node {{nodeId}} uitschakelen?",
    powerOnConfirmTitle: "Node {{nodeId}} inschakelen?",
    resetConfirmTitle: "Node {{nodeId}} herstarten?",
    powerOffConfirmDescription:
      "Dit zal Node {{nodeId}} afsluiten. Alle lopende processen worden beëindigd.",
    powerOnConfirmDescription: "Dit zal Node {{nodeId}} opstarten.",
    resetConfirmDescription:
      "Dit zal Node {{nodeId}} geforceerd herstarten. Niet-opgeslagen gegevens gaan verloren.",
    dontAskAgain: "Niet meer vragen voor node-stroomacties",
    powerOnFor: "ingeschakeld {{duration}} geleden",
    powerOff: "uitgeschakeld",
    powerOnUnreadable: "inschakeltijd niet leesbaar",
    linkUp: "verbinding actief",
    linkDown: "geen verbinding",
    linkAbsent: "switchpoort niet gedetecteerd",
    usbBootArmed: "gereed voor USB-boot — start niet op vanaf eMMC",
    usbBootArmedNote:
      "De USB-bootpin van deze module staat hoog, dus blijft hij bij de volgende herstart stil; zet de USB-route op Apparaat om dit op te heffen.",
    powerOnTimeNote:
      "De inschakeltijd is een tijdstempel die het BMC schrijft wanneer het een node inschakelt, geen meting aan de draaiende module, en hij wordt afgezet tegen de klok van deze browser.",
  },
  connection: {
    rebooting:
      "Het bord start opnieuw op. Dat duurt meestal ongeveer {{expected}} seconden; tot nu toe {{elapsed}}. De pagina komt vanzelf terug.",
    rebootingOverdue:
      "Het bord start na {{elapsed}} seconden nog steeds op, langer dan gebruikelijk. Er wordt doorgewacht; de pagina komt vanzelf terug zodra het antwoordt.",
    lost: "Het bord antwoordt al {{elapsed}} seconden niet meer, en niets hier heeft daarom gevraagd. De pagina blijft het proberen en komt vanzelf terug.",
    cameBack: "Het bord was na {{seconds}} seconden terug.",
  },
  rebootNodes: {
    modalKeep:
      "De BMC herstart. De nodes blijven draaien, maar zijn ongeveer een halve minuut hun netwerk kwijt. Deze pagina, de API en de consoles zijn even lang weg.",
    modal24:
      "De BMC herstart. De nodes zijn ongeveer een halve minuut hun netwerk kwijt, en deze pagina, de API en de consoles zijn even lang weg. Met firmware v2.65.0 of nieuwer houden de nodes normaal hun stroom, maar op een Turing Pi 2 v2.4 is dat niet zeker. Sluit ze eerst af als stroomverlies schade zou doen.",
    modalUnknown:
      "De BMC herstart. De nodes zijn ongeveer een halve minuut hun netwerk kwijt, en deze pagina, de API en de consoles zijn even lang weg. Op een Turing Pi 2 v2.5 houden de nodes hun stroom. Op een v2.4 is dat niet zeker, dus sluit ze eerst af als stroomverlies schade zou doen.",
    noteKeep:
      "Tijdens een BMC-herstart blijven de nodes draaien, maar zijn ze ongeveer een halve minuut hun netwerk kwijt.",
    note24:
      "Bij een BMC-herstart zijn de nodes ongeveer een halve minuut hun netwerk kwijt. Met firmware v2.65.0 of nieuwer houden ze normaal hun stroom, maar op een Turing Pi 2 v2.4 is dat niet zeker; sluit ze eerst af als stroomverlies schade zou doen.",
    noteUnknown:
      "Bij een BMC-herstart zijn de nodes ongeveer een halve minuut hun netwerk kwijt. Op een Turing Pi 2 v2.5 houden ze hun stroom; op een v2.4 is dat niet zeker, dus sluit ze eerst af als stroomverlies schade zou doen.",
    upgradeKeep:
      "De BMC herstart en start het klaargezette image. De nodes blijven draaien, maar zijn ongeveer een halve minuut hun netwerk kwijt. Komt het nieuwe image niet gezond op, dan start het board terug op het huidige.",
    upgrade24:
      "De BMC herstart en start het klaargezette image. De nodes zijn ongeveer een halve minuut hun netwerk kwijt. Met firmware v2.65.0 of nieuwer houden ze normaal hun stroom, maar op een Turing Pi 2 v2.4 is dat niet zeker. Sluit ze eerst af als stroomverlies schade zou doen. Komt het nieuwe image niet gezond op, dan start het board terug op het huidige.",
    upgradeUnknown:
      "De BMC herstart en start het klaargezette image. De nodes zijn ongeveer een halve minuut hun netwerk kwijt. Op een Turing Pi 2 v2.5 houden ze hun stroom. Op een v2.4 is dat niet zeker, dus sluit ze eerst af als stroomverlies schade zou doen. Komt het nieuwe image niet gezond op, dan start het board terug op het huidige.",
  },
  storage: {
    unmounted:
      "De opslag voor instellingen kon niet worden gekoppeld. Het board draait op fabrieksinstellingen en niets wat u wijzigt – wachtwoord inbegrepen – blijft na een herstart bewaard.",
    keyhold:
      "Bij het inschakelen is de veilige modus gevraagd (KEY1). Opgeslagen instellingen worden niet geladen; herstart zonder KEY1 ingedrukt te houden om ze te gebruiken.",
    knownFaults: "Bekende fouten en wat ze betekenen",
    rebootFirst:
      "Een gewone herstart kan genoeg zijn als de fout tijdelijk was; probeer die eerst. Als de melding terugkomt, herstel dan de opslag.",
    repairButton: "Opslag voor instellingen herstellen",
    rebooting: "Herstarten…",
    repairTitle: "Opgeslagen instellingen wissen en opslag herstellen?",
    repairRemoves:
      "Dit verwijdert het instellingenvolume dat niet kon worden gekoppeld en herstart de BMC. Het board komt terug met fabrieksinstellingen (wachtwoord turing).",
    repairErases:
      "De instellingen die op dat volume zijn opgeslagen – netwerkconfiguratie, certificaten, nodenamen en appgegevens – worden definitief gewist en kunnen niet worden hersteld. Ze worden nu niet geladen, maar ze staan er nog tot u dit doet.",
    repairTryReboot:
      "Het koppelen is misschien maar één keer mislukt, dus probeer eerst een gewone herstart. Herstel alleen als de melding terugkomt.",
    repairStarted:
      "Het instellingenvolume wordt verwijderd en het board herstart.",
    repairFailed: "De opslag voor instellingen kon niet worden hersteld",
  },
  addressCard: {
    title: "IP-adres",
    mode: "Adresmodus",
    static: "Statisch",
    addressLabel: "Adres / prefix",
    dnsLabel: "Resolvers, door komma's gescheiden",
    searchLabel: "Zoekdomein",
    incomplete: "Typ het adres met prefix, zoals 192.168.1.20/24.",
    cannotCheck: "Het board kon niet over dit adres worden bevraagd.",
    apply: "Toepassen",
    tryIt: "Uitproberen",
    windowLabel: "Bevestig binnen",
    discard: "wijzigingen verwerpen",
    tryItNote:
      "Uitproberen zet het adres op het board en neemt het vanzelf terug tenzij u bevestigt — vanaf deze pagina, herladen op het nieuwe adres.",
    applyWarning:
      "Dit verandert het adres waarop u het board nu bereikt. Deze pagina stopt hier met antwoorden. Open haar op het nieuwe adres en bevestig binnen {{seconds}} seconden, anders zet het board het oude adres zelf terug.",
    applied: "Toegepast, nog niet bewaard",
    appliedNote:
      "Open deze pagina op het nieuwe adres en bevestig voor de tijd om is, anders gaat het terug.",
    applyFailed: "Het adres is niet toegepast",
    pendingTitle: "{{address}} wacht op bevestiging",
    pendingNoClock: "De tijd loopt.",
    countdown: "Nog {{seconds}} seconden om te bevestigen.",
    tryingNow: "U probeert het uit. Niets wordt bewaard tot u bevestigt.",
    confirm: "Behouden",
    confirmed: "Bewaard. Een herstart komt nu hierop terug.",
    confirmFailed: "Het adres is niet bewaard",
    revertNow: "Het oude nu terugzetten",
    confirmFromThere:
      "Een bevestiging telt alleen als ze op het nieuwe adres aankomt — deze pagina, daar geopend. Vanaf een shell op het board bewijst ze niets en wordt ze geweigerd.",
    wasReverted:
      "De wijziging van {{at}} is teruggedraaid omdat ze niet is bevestigd.",
    applyFailedRevert:
      "De wijziging van {{at}} kon niet worden toegepast; het vorige adres is direct teruggezet.",
    fileUnreadable:
      "Het interfaces-bestand van het board kon niet worden gelezen. Een bevestigde wijziging vervangt het hele bestand en bewaart een kopie als /etc/network/interfaces.hand-written.<tijd>.",
    fileHandEdited:
      "Het interfaces-bestand van het board is met de hand geschreven. Een bevestigde wijziging vervangt het hele bestand en bewaart een kopie als /etc/network/interfaces.hand-written.<tijd>.",
    fileKept: "Het vorige bestand is bewaard als {{path}}.",
    replaceTitle: "Het interfaces-bestand vervangen?",
    replaceWarning:
      "Het interfaces-bestand van het board is met de hand geschreven. Een bevestigde wijziging vervangt het hele bestand; een kopie blijft bewaard als /etc/network/interfaces.hand-written.<tijd>.",
    revertFailed: "Het oude adres is niet teruggezet",
    noBridgeTitle: "Dit board heeft geen bridge {{name}}",
    noBridgeBody:
      "Deze pagina beheert alleen de bridge {{name}} en is hier dus alleen-lezen. Hieronder staan de interfaces van het board. Wijzig ze via SSH, of zet de standaardindeling met {{name}} terug.",
    defaultRoute: "standaardroute",
    noAddress: "geen adres",
  },
  metrics: {
    portSettings: "Poorten / VLAN's",
    linkSpeedFor: "Linksnelheid voor {{port}}",
    autoSpeed: "Automatisch",
    traffic: "Dataverkeer",
    errors: "Fouten en drops",
    macs: "MAC-tabel",
    vlans: "VLAN's",
    ingress: "Ontvangst",
    egress: "Verzending",
    packets: "Pakketten",
    bytes: "Hoeveelheid data",
    rxErrors: "RX-fouten",
    txErrors: "TX-fouten",
    crc: "CRC-fouten",
    rxDrops: "RX-drops",
    txDrops: "TX-drops",
    collisions: "Botsingen",
    changes: "Linkwijzigingen",
    port: "Poort",
    all: "Alle poorten",
    search: "MAC-adres zoeken",
    empty: "Geen overeenkomende vermeldingen",
    loading: "Statistieken laden …",
    unavailable: "Statistieken niet beschikbaar. Probeer opnieuw.",
    idle: "Geen link",
    rate: "Mbit/s",
    flowScale:
      "Lijndikte toont download + upload per poort. De switch telt inkomend verkeer van alle poorten op, ook tussen nodes.",
    flow: "Gegevensstroom",
    perspective:
      "RX = download, TX = upload. Vanuit de node voor nodes en vanuit de switch voor GE-poorten.",
    counters:
      "Vanuit de switch · Totale tellers per poort. CRC-fouten zijn opgenomen in RX-fouten. Drops worden apart geteld. Als je eigen switch LLDP-pakketten stuurt, lopen de RX-drops van GE0 en GE1 ongeveer elke 30 seconden met één op. Dat is onschuldig.",
    learned:
      "Geleerde unicast-adressen. Vermeldingen kunnen na inactiviteit verdwijnen.",
    bond: "Uplink",
    independent: "Onafhankelijke poorten",
    backup: "Active Backup",
    activePort: "Actieve poort",
    refresh: "Vernieuwen",
    totals: "Totalen",
    latest: "Laatste meting",
    link: "Link",
    filter: "Filteren op poort",
    history: "Geschiedenis",
    noData: "Geen gegevens",
    node: "Node",
    qos: "QoS en limieten",
    intoSwitch: "De switch in (Mbit/s)",
    outOfSwitch: "De switch uit (Mbit/s)",
    qosDirections:
      "De switch in gaat wat een node verstuurt en wat op GE0 en GE1 uit je netwerk binnenkomt. De switch uit is de andere richting.",
    trialElsewhere: "Een wijziging op “{{tab}}” wacht op bevestiging.",
    showTrial: "Tonen",
    refreshFailed:
      "Vernieuwen mislukt. De laatst bekende waarden blijven zichtbaar.",
    macsTruncated:
      "De tabel en de zoekfunctie zijn beperkt tot de eerste 512 geleerde adressen.",
    qosChanged:
      "De QoS-instellingen zijn tijdens het bewerken gewijzigd. Controleer de huidige limieten voordat je de wijzigingen toepast.",
    qosDiscard: "Concept verwijderen en huidige limieten laden",
    qosExpired:
      "De QoS-test is verlopen of vervangen. Controleer de huidige limieten.",
    qosConflict:
      "Er staat een andere netwerkwijziging open of de test is gewijzigd. Controleer de status en probeer het opnieuw.",
    priority: "Prioriteit",
    qosUnsupported: "QoS-poortlimieten worden nog niet ondersteund.",
    qosUnavailable: "QoS-gegevens niet beschikbaar.",
    qosPending: "QoS-test loopt ({{seconds}}s).",
    unlimited: "Onbeperkt",
    qosHint: "Prioriteit 7 is het hoogst.",
    qosPauseWarning:
      "Als een node boven de limiet blijft verzenden, kunnen pauzeframes van de switch de verbinding blokkeren. Dit treft vooral aanhoudend UDP-verkeer. TCP past de verzendsnelheid meestal aan. Verwijder bij een instabiele verbinding de limiet of schakel pauzeframes op de betrokken node uit met deze opdracht.",
    qosLowUplinkWarning:
      "Een limiet onder 10 Mbit/s op GE0 of GE1 kan de externe toegang tot de BMC blokkeren. Nul betekent onbeperkt.",
    qosLowUplinkAccept:
      "Ik begrijp het risico en wil deze lage uplinklimiet testen.",
  },
  switchConfig: {
    badgeFilteringOn: "VLAN-filter aan",
    badgeFilteringOff: "VLAN-filter uit",
    badgeStpOn: "STP aan",
    badgeStpOff: "STP uit",
    badgeLagOn: "LACP aan",
    oneNetwork:
      "Alle poorten delen één netwerk. De VLAN-kolommen gelden zodra filteren aan staat.",
    port: "Poort",
    link: "Verbinding",
    traffic: "Verkeer",
    untaggedOn: "Untagged VLAN op {{port}}",
    taggedOn: "Tagged VLAN's op {{port}}",
    none: "geen",
    bmcUntaggedOnly:
      "Dit board leest alleen untagged frames, dus een tag hier zou verkeer zijn dat het niet kan zien.",
    startFrom: "Begin met",
    filtering:
      "Naar VLAN's kijken (uit betekent één plat netwerk, wat de tabel ook zegt)",
    spanningTree:
      "Spanning tree, zodat twee uplinks in hetzelfde netwerk geen lus kunnen vormen",
    names: "Namen voor deze VLAN's",
    unnamed: "naamloos",
    notNumbers: "Iets in de tabel is geen VLAN-nummer.",
    cannotCheck: "Dit board kan een configuratie niet vooraf controleren.",
    windowLabel: "Bevestig binnen",
    confirmFromHere:
      "Bevestig vanaf de browser of machine waarmee je dit board bereikt — dat is het bewijs. Een bevestiging vanuit een shell op het board zelf bewijst niets, en het board weigert hem.",
    thisBoard: "dit bord",
    lacpUplink: "LACP-uplink",
    bondSlave: "bond-slave",
    backupHint:
      "Bij het opstarten heeft ge0 de voorkeur. De switch gebruikt één poort tegelijk. Na een omschakeling blijft ge1 actief totdat die verbinding uitvalt.",
    bondSlaveHint:
      "Stel de uplink-VLAN's in op bond0. De poorten ge0 en ge1 hebben geen eigen VLAN's.",
    lacpShort: "LACP-uplink (bond0)",
    lacp: "Bundel ge0 en ge1 tot één 802.3ad-verbinding. De switch aan de andere kant heeft LACP nodig op beide poorten. Uit: twee onafhankelijke uplinks.",
    handWritten:
      "Het netwerkbestand van het board (/etc/network/interfaces) is met de hand geschreven, en {{mode}} heeft bond0 daarin nodig zodat een herstart de bond kan opzetten. Een bevestigde {{mode}}-wijziging vervangt het hele bestand en bewaart een kopie als /etc/network/interfaces.hand-written.<tijd>. Of laat {{mode}} uit en behoud het bestand.",
    replaceHandWritten: "Mijn met de hand geschreven netwerkbestand vervangen",
    bondExists:
      "bond0 bestaat al op dit board, en het board heeft het niet zelf aangemaakt (een met de hand geschreven netwerkbestand of een eerdere run). Opnieuw aanmaken zou mislukken, dus er is niets gewijzigd. Verwijder bond0, of beheer het zelf en gebruik onafhankelijke uplinks.",
    spanningTreeLag:
      "Spanning Tree staat uit omdat bond0 één logische uplink is.",
    apply: "Toepassen",
    applyWarning:
      "Dit wijzigt de switch waardoor u verbonden bent. De wijziging wordt toegepast maar NIET behouden: kan deze pagina het bord niet binnen ongeveer {{seconds}} seconden bereiken, dan zet het bord de vorige configuratie zelf terug. Er is dan niets stuk — herlaad en probeer opnieuw.",
    applied: "Toegepast, en nog niet behouden.",
    appliedNote:
      "Bevestig voordat het venster verstrijkt, anders gaat het terug.",
    applyFailed: "De configuratie is niet toegepast",
    pendingTitle: "Een wijziging wacht op bevestiging",
    waitingForUplink:
      "Het aftellen is nog niet begonnen: de uplink stuurt nog niet door. Spanning tree houdt een poort eerst zijn eigen vertraging vast.",
    countdown: "Nog {{seconds}} seconden om te bevestigen.",
    confirm: "Behouden",
    confirmed: "Behouden. Een herstart komt nu hierop terug.",
    confirmFailed: "De wijziging is niet behouden",
    revertNow: "Zet de oude nu terug",
    revertFailed: "De oude configuratie is niet teruggezet",
    wasReverted:
      "Uw wijziging van {{at}} is teruggezet omdat die niet op tijd is bevestigd.",
    oneAtATime:
      "Bevestig of draai de wachtende wijziging terug voordat u een volgende toepast.",
    edit: "Bewerken",
    filteringShort: "VLAN-filtering",
    filteringOnNote: "Elke poort bereikt alleen de VLAN's die erbij staan.",
    presetPlaceholder: "Begin met een voorinstelling…",
  },
  console: {
    inputTerm: "Hier typen",
    header: "Seriële console",
    readerTask: "Leestaak",
    readerRunning: "actief",
    readerInitialized: "niet gestart",
    readerStopped: "gestopt",
    readerUnknown: "niet gemeld",
    readerUnavailable:
      "Deze BMC-daemon meldt geen status van het seriële lezen.",
    readerNote:
      "Dit is de staat van de UART-leestaak van de daemon zelf, niet die van de module. Een uitgeschakelde module, of een die is opgestart en stil is, heeft een leestaak in dezelfde staat als een module die midden in het opstarten zit.",
    stateConnecting: "verbinden",
    stateOpen: "verbonden",
    stateClosed: "gesloten",
    stateFailed: "niet verbonden",
    negotiated: "als {{protocol}}",
    closeCode: "sluitcode {{code}}",
    closeCodeReason: "sluitcode {{code}}: {{reason}}",
    reconnectButton: "Opnieuw verbinden",
    clearButton: "Wissen",
    redrawButton: "Opnieuw tekenen",
    noSession:
      "Er is geen sessietoken om de console mee te authenticeren. Log uit en weer in.",
    failed: {
      certificate:
        "Uw browser vertrouwt het certificaat van dit bord niet. De rest van deze pagina werkt omdat u de waarschuwing hebt geaccepteerd, en dat geldt niet voor een WebSocket \u2014 en dat is precies wat de console is. Twee oplossingen: vertrouw de certificaatautoriteit van het bord in uw browser, of benader het bord via de vloot, waar TLS eindigt op een certificaat dat uw browser al vertrouwt.",
      session:
        "Het bord heeft deze sessie geweigerd. Meld u opnieuw aan; de console werd om dezelfde reden geweigerd als al het andere op deze pagina.",
      daemon:
        "De daemon van dit bord is te oud voor de console. Werk de firmware bij, dan werkt hij; er is niets mis met uw certificaat of uw sessie.",
      unreachable:
        "Het bord antwoordde helemaal niet, dus de console is niet het probleem. Mogelijk start het opnieuw op of is het niet op het netwerk.",
    },
    failedHint:
      "Een browser zegt niet waarom een WebSocket-handshake mislukte; alle oorzaken komen hier aan als een sluiting zonder reden. Werkt de rest van deze pagina wel, dan is het meestal het certificaat van het bord: een browser opent geen WebSocket naar een certificaat dat hij niet vertrouwt, en de waarschuwing accepteren geldt NIET voor deze verbinding. Vertrouw de certificaatautoriteit van het bord, of gebruik de vloot, waar TLS eindigt op een certificaat dat uw browser al vertrouwt. De andere twee oorzaken zijn een geweigerd sessietoken en een te oude daemon.",
    inputNote:
      "Toetsen gaan precies zoals getypt naar de module, ook Ctrl-C, Tab en de pijltjestoetsen. De HTTP-schrijver hieronder voegt altijd een regeleinde toe en kan die dus niet sturen: gebruik hem vanuit scripts, niet bij een bootprompt.",
    ariaTerminal: "Seriële console voor node {{nodeId}}",
    restTitle: "Het regelgerichte alternatief",
    restIntro:
      "Dezelfde UART is bereikbaar over gewone HTTP, zonder WebSocket:",
    restRead: "geeft de volledige buffer van 16 KiB van de node terug.",
    restWrite: "schrijft één regel.",
    localIntro:
      "Op de BMC zelf is /dev/ttyNodeN de gedeelde console van de node, waarbij N het nodenummer is (1 tot 4). Hij toont precies wat deze pagina toont, en een lokaal hulpmiddel kan erin typen:",
    localSpeed:
      "De snelheid wordt ingesteld in de instellingen van de node (Stroomregeling, Bewerken), niet door het hulpmiddel.",
    wrongSpeed:
      "Dit lijkt de verkeerde consolesnelheid. RK1 gebruikt 1500000, CM4 en de meeste andere 115200.",
    wrongSpeedNow: "Deze node staat ingesteld op {{baud}} baud.",
    wrongSpeedHow:
      "Stel de consolesnelheid van node {{nodeId}} in onder Stroomregeling, Bewerken.",
    wrongSpeedAction: "Stroomregeling openen",
    speedChange: "wijzigen",
  },
  usb: {
    header: "USB-route",
    modeSelect: "USB-modus",
    nodeSelect: "Aangesloten node",
    submitButton: "Wijzigen",
    changeSuccessTitle: "USB-modus gewijzigd",
    changeSuccessMessage: "USB-modus succesvol gewijzigd.",
    changeFailedTitle: "Wijzigen van USB-modus mislukt",
    mode: {
      definitionsTitle: "Definities van USB-modi",
      usageWord: "Gebruik",
      hostDefinition: "Schakelt de voeding van de USB_OTG-poort in.",
      hostUsage:
        "Gebruik wanneer u USB-apparaten (zoals toetsenbord, muis, USB-station, enz.) via de USB_OTG-poort op ondersteunde modules wilt aansluiten.",
      device: "Apparaat",
      deviceDefinition: "De standaardmodus. Schakelt de USB_OTG-voeding uit.",
      deviceUsage: "Gebruik in alle andere gevallen.",
      flashDefinition:
        "Zet de module in flashmodus en stelt de USB_OTG in op apparaatmodus.",
      flashUsage: "Gebruik om de module te flashen via de USB_OTG-poort.",
      usbNode1: "Node 1 USB-A compatibiliteitsmodus",
      usbNode1Definition:
        "Door deze optie te selecteren, wordt de primaire USB-interface van Node 1 naar de USB-A-poort geleid. Sommige modules zoals Raspberry Pi CM4 hebben geen secundaire interface en werken daarom niet.",
      usbNode1Usage:
        "Gebruik deze optie als USB-apparaten niet worden gedetecteerd bij het aansluiten.",
    },
  },
  firmwareUpgrade: {
    showFewer: "minder tonen",
    releaseNotes: "Notities",
    parkButton: "Uploaden naar de SD-kaart",
    parkModalTitle: "Dit image naar de kaart uploaden?",
    parkModalDescription:
      "Het image wordt naar de SD-kaart geschreven en verder niets: geen herstart, niets klaargezet. Het verschijnt daarna in de lijst hierboven en is als elke andere versie te installeren.",
    statusUpdateInstall: "{{version}} installeren",
    checkingStale:
      "Nog bezig met controleren – de lijst is mogelijk verouderd. Laad de pagina later opnieuw.",
    confirmFrom: "Wordt geïnstalleerd vanaf {{source}} ({{repo}}).",
    statusUpdateNoSource:
      "Geen enkele ingestelde bron is {{repo}}, dus dit kan hier niet worden geïnstalleerd.",
    confirmNotListed:
      "De lijst hieronder bevat deze versie nog niet. Het board haalt hem rechtstreeks op bij {{source}}.",
    directButton: "Uploaden en installeren",
    directModalTitle: "Dit image installeren?",
    directModalDescription:
      "Het image wordt naar de vrije slot geschreven en klaargezet voor de volgende start. Er verandert niets totdat u herstart. Staat er al een update klaar, dan weigert het board.",
    directNoCard:
      "Dit board heeft geen bruikbare SD-kaart, dus het image kan niet voor later worden bewaard. Het wordt direct geïnstalleerd: naar de vrije slot geschreven en klaargezet voor de volgende start. Er verandert niets totdat u herstart.",
    installDirectly: "In plaats daarvan direct installeren",
    dismiss: "Sluiten",
    successStaged: "Image klaargezet voor de volgende start",
    successStagedMessage:
      "Er verandert niets totdat u herstart; de knop om te herstarten staat in het paneel hierboven.",
    rebootToApply: "Herstarten om toe te passen",
    firmwareSlots: "Firmwareslots",
    promotionPassed: "Geslaagd",
    promotionRolledBack: "Teruggezet",
    promotionUnknown: "Vastgelegd",
    statusCurrent: "Up-to-date",
    statusUpdate: "Update beschikbaar · {{version}}",
    uploadButton: ".tpu uploaden",
    sourcesButton: "Bronnen",
    colVersion: "Versie",
    colSource: "Bron",
    showAllVersions: "Alle {{count}} versies tonen",
    slotNothingStaged: "niets klaargezet",
    slotRunning: "Actief",
    slotRollback: "Terugval",
    slotVersionUnreadable: "versie niet leesbaar",
    slotMissing: "niet gemeld",
    slotNextboot: "Volgende start",
    slotStagedUnknown: "niet te lezen",
    slotStagedTitle: "Er staat een update klaar",
    slotStagedDescription:
      "De volgende herstart start het andere slot. Tot dan draait het board verder op de firmware hieronder.",
    slotStagedDescriptionNamed:
      "De volgende herstart start {{version}}. Tot dan blijft het board de hieronder vermelde firmware draaien.",
    slotStagedUnnamed: "vastgelegd zonder naam",
    checking: "bronnen worden nu gecontroleerd",
    keepPageOpen:
      "Laat deze pagina open staan tot er staat dat de update klaarstaat. Opnieuw laden of het tabblad sluiten beëindigt het verzoek dat het antwoord brengt.",
    uploadCanClose:
      "U kunt dit venster sluiten; de voortgang blijft op de pagina zichtbaar. Laat de pagina open staan tot de upload klaar is.",
    installConfirm: "Installeren",
    installDismiss: "Niet installeren",
    updateStable: "Stabiel kanaal",
    updateEdge: "Edge-kanaal",
    updateUnavailable:
      "kon niet worden gecontroleerd — het board heeft mogelijk geen route naar GitHub",
    slotPromotion: "Laatste promotie",
    slotsUnavailable: "Deze BMC-daemon meldt geen firmwareslots.",
    slotsAbsent:
      "Dit board meldt geen A/B-firmware-indeling, dus er is geen tweede slot en niets om op terug te vallen.",
    slotRollbackNote:
      "Het terugvalvolume is niet aangekoppeld, dus de versie ervan is op een draaiend systeem niet te lezen. Het volume en de grootte zijn alles wat het board erover meldt.",
    slotPromotionNote:
      "De promotie is het oordeel van de eigen startcontrole van het board bij de laatste start. Een board dat zijn controles niet doorstond en zichzelf terugzette op de vorige firmware, meldt dat hier en nergens anders.",
    fileInput: ".tpu- of .tpu.xz-bestand",
    checksumPending: "SHA-256 wordt berekend…",
    checksumFailed:
      "SHA-256 kon niet worden berekend. Vul de verwachte controlesom in of laat het veld leeg om zonder door te gaan.",
    shaInput: "SHA-256 (optioneel)",
    checksumInvalid:
      "Voer een SHA-256-controlesom van 64 hexadecimale tekens in.",
    checksumMismatch:
      "De ingevoerde SHA-256-controlesom komt niet overeen met het gekozen bestand.",
    ariaProgress: "Voortgang firmware-upgrade",
    uploading: "BMC-firmware uploaden...",
    writing: "Firmware schrijven naar BMC...",
    success: "Image geparkeerd op de SD-kaart",
    successMessage:
      "Hij staat nu onder SD-kaart in de versielijst hieronder, waar je hem kunt installeren.",
    uploadFailed: "Uploaden van BMC-firmware mislukt",
    writtenData: "{{written}} geschreven",
    error: "Er is een fout opgetreden",
  },
  flashNode: {
    header: "Node flashen",
    fileInput: "Bestand (extern of lokaal)",
    shaInput: "SHA-256 (optioneel)",
    skipCrc: "CRC overslaan",
    submitButton: "Besturingssysteem installeren",
    ariaProgress: "Voortgang flashen",
    flashModalTitle: "Besturingssysteemimage installeren",
    flashModalDescription:
      "U staat op het punt een nieuw image naar de geselecteerde node te schrijven.",
    uploading: "Image overbrengen naar node {{nodeId}}...",
    flashing: "Image flashen naar node {{nodeId}}...",
    flashingCrc: "CRC controleren en image flashen naar node {{nodeId}}...",
    transferRefused: "Het image is niet overgebracht",
    transferFailed: "Overbrengen van image naar node {{nodeId}} mislukt",
    success: "Flashen geslaagd",
    successMessage: "Image succesvol geflasht naar de node",
  },
  about: {
    boardModel: "Boardmodel",
    boardSerial: "Serienummer board",
    hostname: "Hostnaam",
    firmwareVersion: "Firmwareversie",
    daemonVersion: "Daemonversie",
    unavailable: "versie niet beschikbaar",
    buildTime: "Buildtijd",
    buildVersion: "Buildversie",
    buildrootRelease: "Buildroot-release",
    kernel: "Linux-kernel",
    apiVersion: "API-versie",
    ariaCopy: "{{value}} kopiëren",
    copied: "Gekopieerd",
  },
  certificate: {
    ownCaNote:
      "Een browser die uw eigen certificaatautoriteit vertrouwt, heeft geen uitzondering nodig, en de seriële console werkt.",
    ownCaGuide: "Zo doet u dat",
    sourceAcme:
      "Het board heeft dit certificaat van uw certificaatautoriteit (CA) en vernieuwt het zelf.",
    sourceAcmeOff:
      "Dit certificaat kwam van uw CA. Automatische certificaten staan nu uit, dus niemand vernieuwt het. Zet ze weer aan of verwijder het.",
    sourceReplaced:
      "Automatische certificaten vervangen dit geüploade certificaat door een certificaat van uw CA.",
    sourceWaiting:
      "Het board gebruikt zijn eigen certificaat tot uw CA er een stuurt.",
    locked:
      "Automatische certificaten staan aan, dus u kunt hier geen certificaat uploaden of verwijderen. Zet ze eerst uit.",
  },
  acme: {
    title: "Automatische certificaten (ACME)",
    intro:
      "Het board kan zijn certificaat van uw eigen certificaatautoriteit (CA) halen en zelf vernieuwen.",
    port80: "De CA moet dit board op poort 80 kunnen bereiken.",
    on: "Aan",
    setUp: "Automatische certificaten aanzetten (ACME)",
    directory: "Adres van de CA",
    names: "Namen",
    hostName: "De hostnaam van het board",
    lastSuccess: "Laatste keer gelukt",
    lastAttempt: "Laatste poging",
    nextAttempt: "Volgende poging",
    never: "Geen",
    asking: "De CA wordt nu gevraagd…",
    unplanned: "Nog geen tijd gepland",
    afterClock: "Nadat de klok goed staat",
    clock:
      "Wachten op de klok. Het board vraagt de CA pas als zijn klok goed staat.",
    lastError: "Laatste fout",
    readFailed:
      "Het board gaf de status niet. Als het certificaat net is veranderd, laad deze pagina opnieuw.",
    turnOn: "Aanzetten",
    change: "Instellingen wijzigen",
    renew: "Nu vernieuwen",
    turnOff: "Uitzetten",
    turnOffTitle: "Automatische certificaten uitzetten?",
    turnOffConfirm:
      "Het huidige certificaat blijft in gebruik, maar het board vernieuwt het niet meer. Het board vergeet zijn account bij de CA en de EAB-sleutel.",
    onTitle: "Automatische certificaten aanzetten",
    editTitle: "Instellingen van automatische certificaten",
    urlField: "Directory-adres van de CA",
    urlHint:
      "Het board vraagt een certificaat aan voor de sleutel die het al gebruikt. De sleutel die het board zelf maakt, is ECDSA P-384: een CA die alleen RSA toestaat, weigert die.",
    caField: "Rootcertificaat van de CA (PEM-tekst)",
    caFile: "Bestand kiezen",
    fileFailed: "Het bestand kon niet worden gelezen.",
    namesField: "Namen voor het certificaat",
    namesHint:
      "DNS-namen of IP-adressen, één per regel. Laat leeg om de hostnaam van het board te gebruiken.",
    eabLegend: "External Account Binding (EAB), alleen als uw CA erom vraagt",
    eabKeep: "Opgeslagen sleutel houden (sleutel-ID {{id}})",
    eabReplace: "Nieuwe sleutel invoeren",
    eabRemove: "Opgeslagen sleutel verwijderen",
    keyId: "Sleutel-ID",
    hmacKey: "HMAC-sleutel",
    hmacHint: "Na het opslaan toont het board deze sleutel nooit meer.",
    replace: "Ja, vervang het certificaat dat naar dit board is geüpload.",
    browserNote:
      "Een browser die uw CA niet vertrouwt, waarschuwt na de wijziging. Voeg eerst het rootcertificaat van de CA toe aan de browser.",
    save: "Wijzigingen opslaan",
    problems: {
      url: "Vul het directory-adres van uw CA in.",
      ca: "Voeg het rootcertificaat van uw CA toe.",
      privateKey:
        "Dat was een privésleutel. Die is niet verzonden en het veld is leeggemaakt. Voeg alleen het certificaat toe.",
      eabHalf: "Vul de sleutel-ID en de HMAC-sleutel in.",
      eabMoved:
        "De opgeslagen sleutel hoort bij het oude adres van de CA. Voer een nieuwe in of verwijder hem.",
      replace: "Vink het vakje aan om het geüploade certificaat te vervangen.",
    },
    turnedOn: "Automatische certificaten staan aan.",
    saved: "Instellingen opgeslagen.",
    saveFailed: "De instellingen zijn niet opgeslagen",
    renewFailed: "De vernieuwing is niet gestart",
    offFailed: "Automatische certificaten zijn niet uitgezet",
  },
  otlp: {
    title: "Logexport (OpenTelemetry)",
    intro: "Stuur de logs van het board via OTLP/HTTP naar uw logserver.",
    on: "Aan",
    off: "Uit",
    setUp: "Logexport instellen",
    change: "Instellingen wijzigen",
    enable: "De logs versturen",
    endpoint: "Adres (volledige URL)",
    exampleCollector: "OpenTelemetry Collector:",
    exampleVictoria: "VictoriaLogs:",
    secretsNote:
      "Zet geheimen in een header, niet in het adres: het board toont het adres en bewaart het in een back-up van de instellingen.",
    caField: "CA-certificaat (PEM-tekst)",
    caHint: "Optioneel. Laat leeg om de CA-lijst van het board te gebruiken.",
    caStored: "Er is een certificaat opgeslagen.",
    caRemove: "Certificaat verwijderen",
    caKeep: "Opgeslagen certificaat houden",
    caFile: "Bestand kiezen",
    fileFailed: "Het bestand kon niet worden gelezen.",
    headers: "Headers",
    headersStored: "Opgeslagen: {{names}}",
    headersKeep: "Opgeslagen headers houden",
    headersReplace: "Allemaal vervangen",
    headersRemove: "Verwijderen",
    headerName: "Naam",
    headerValue: "Waarde (geheim)",
    headerAdd: "Header toevoegen",
    headerDrop: "Header {{number}} verwijderen",
    headerHint: "Na het opslaan toont het board een waarde nooit meer.",
    headersDropped:
      "De server of de CA is veranderd, dus het board verwijdert de opgeslagen headers. Voer ze opnieuw in.",
    plainText:
      "Met http:// kan iedereen onderweg in het netwerk de headers lezen. Gebruik https:// als dat kan.",
    kernel: "Ook kernelmeldingen versturen",
    test: "Testregel versturen",
    testing: "Testregel wordt verstuurd…",
    testOk: "De server heeft de testregel geaccepteerd.",
    testBad: "De testregel is niet geaccepteerd.",
    testStatus: "HTTP-status: {{status}}",
    testBusy:
      "Het board heeft de test niet gestart. Misschien loopt er al een.",
    testFailed: "De test is niet uitgevoerd",
    waiting: "Wachtend",
    sent: "Verstuurd",
    dropped: "Weggevallen",
    lastSuccess: "Laatste keer gelukt",
    lastError: "Laatste fout",
    never: "Geen",
    readFailed: "Het board gaf de status niet.",
    saved: "Instellingen voor logexport opgeslagen.",
    saveFailed: "De instellingen zijn niet opgeslagen",
    changedMeanwhile:
      "De instellingen zijn intussen veranderd, dus er is niets opgeslagen. Als u de nieuwe instellingen laadt, verdwijnt wat u hier hebt ingevuld.",
    loadNew: "Nieuwe instellingen laden",
    saveAnyway: "Toch opslaan",
    caOtherHost:
      "Het opgeslagen CA-certificaat blijft, en het board vertrouwt dan geen ander. Gebruikt de nieuwe server het niet, kies dan “Certificaat verwijderen”.",
    problems: {
      url: "Vul een volledig adres in dat met http:// of https:// begint.",
      userInfo:
        "Haal de gebruikersnaam en het wachtwoord uit het adres. Zet ze in een header.",
      privateKey:
        "Dat was een privésleutel. Die is niet verzonden en het veld is leeggemaakt. Voeg alleen het certificaat toe.",
      headerHalf: "Vul de naam en de waarde van de header in.",
      headerName: "Een headernaam heeft geen spaties en geen dubbele punt.",
      headerTwice: "Elke headernaam mag maar één keer voorkomen.",
    },
  },
  sshKeys: {
    title: "SSH-sleutels",
    intro:
      "Een sleutel in deze lijst logt via SSH in als root, met volledige controle over het board.",
    tooOld:
      "De firmware van dit board is te oud om hier SSH-sleutels te beheren. Werk de firmware bij.",
    noKeys: "Geen sleutels.",
    noComment: "Geen commentaar",
    bits: "{{bits}} bit",
    options: "opties",
    optionsNote:
      "De regel begint met opties, zoals from= of command=, die deze sleutel kunnen beperken.",
    certAuthority: "cert-authority",
    certAuthorityNote:
      "Deze sleutel logt zelf niet in. Elk certificaat dat ermee is ondertekend kan dat wel.",
    unreadable:
      "Regels van het sleutelbestand die het board niet kan lezen: {{count}} (regelnummers: {{numbers}}). Ze zijn met de hand geschreven en blijven ongewijzigd.",
    listFailed: "De sleutels konden niet worden gelezen",
    add: "Sleutel toevoegen",
    addTitle: "SSH-sleutel toevoegen",
    field: "Openbare sleutel (één regel uit een .pub-bestand)",
    chooseFile: "Kies een .pub-bestand",
    submit: "Toevoegen",
    emptyInput: "Plak een openbare sleutel of kies een .pub-bestand.",
    multiline: "Dit is meer dan één regel. Voeg één sleutel tegelijk toe.",
    privateKey:
      "Dat was een privésleutel. Hij is niet verzonden en het veld is leeggemaakt. Gebruik het .pub-bestand.",
    fileFailed: "Het bestand kon niet worden gelezen.",
    added: "Sleutel toegevoegd.",
    already: "Die sleutel stond er al.",
    addFailed: "Sleutel toevoegen: het board meldt een probleem",
    remove: "Verwijderen",
    removeNamed: "Verwijderen: sleutel {{name}}",
    removeTitle: "Deze sleutel verwijderen?",
    lastKey:
      "Dit is de laatste sleutel. Daarna is voor inloggen via SSH het wachtwoord nodig.",
    lastReadableKey:
      "Dit is de laatste sleutel die het board kan lezen. Tenzij een van de onleesbare regels een werkende sleutel bevat, is voor inloggen via SSH daarna het wachtwoord nodig.",
    removed: "Sleutel verwijderd.",
    removeFailed: "Sleutel verwijderen: het board meldt een probleem",
  },
  ui: {
    aboutThis: "Over {{subject}}",
    readMore: "Meer lezen",
    save: "Opslaan",
    cancel: "Annuleren",
    continue: "Doorgaan",
    reboot: "Herstarten",
    selectPlaceholder: "Selecteer...",
    pageNotFound: "Pagina niet gevonden",
    backToHome: "Terug naar startpagina",
    ariaPasswordVisibility: "Wachtwoordzichtbaarheid wisselen",
    ariaUploadFile: "Bestand uploaden",
    durationHours: "{{value}} u",
    durationMinutes: "{{value}} min",
    staleBundle:
      "De interface is bijgewerkt. Laad de pagina opnieuw om de nieuwe versie te gebruiken.",
    reloadPage: "Opnieuw laden",
    requestFailed: "De wijziging is niet toegepast",
    boardDidNotAnswer: "Het bord antwoordde niet",
    changeMayHaveApplied:
      "De wijziging is mogelijk wel of niet toegepast. Controleer de huidige status voordat je het opnieuw probeert.",
  },
  settings: {
    timeOffset: "afwijking {{value}} {{unit}}",
  },
  // SSH keys and the password on several boards at once.
  fleetAccess: {
    title: "Sleutels en wachtwoord",
    intro:
      "SSH-sleutels en het wachtwoord op meerdere boards tegelijk. Elk board antwoordt voor zichzelf.",
    boards: "Boards",
    boardsHint:
      "Wijzigingen gaan naar de geselecteerde boards. Als er mislukken of worden overgeslagen, blijven alleen die geselecteerd, zodat een tweede poging alleen die bereikt.",
    selectOne: "Selecteer minstens één board.",
    notOnSelected: "Geen geselecteerd board heeft deze sleutel.",
    noneAnswered:
      "Geen board heeft geantwoord. Misschien is je aanmelding verlopen: laad deze pagina opnieuw.",
    selectAll: "Alles selecteren",
    selectNone: "Niets selecteren",
    readAgain: "Opnieuw lezen",
    running: "Bezig met de boards…",
    state: {
      loading: "wordt gelezen…",
      ready: "klaar",
      factory:
        "heeft nog het fabriekswachtwoord: alleen het wachtwoord kan worden gewijzigd",
      tooOld: "firmware te oud voor SSH-sleutels",
      noAnswer: "geen antwoord",
      failed: "kon niet worden gelezen:",
      oldOrSignedOut:
        "firmware te oud voor SSH-sleutels, of je aanmelding is verlopen",
      signedOut: "je aanmelding is verlopen: laad deze pagina opnieuw",
    },
    notCounted:
      "De sleutels van deze boards staan niet in de lijst: {{boards}}.",
    onBoards: "Op: {{boards}}",
    missingOn: "Ontbreekt op: {{boards}}",
    differs: "De boards hebben niet dezelfde regel voor deze sleutel.",
    addKey: "Toevoegen aan de geselecteerde boards",
    passwordIntro:
      "Voor het account root van elk geselecteerd board. Het is het wachtwoord van de webpagina en van SSH op elk board. Na foute pogingen kan een board je een tijdje weigeren.",
    addResults: "Sleutel toevoegen",
    removeResults: "Sleutel {{fingerprint}} verwijderen",
    passwordResults: "Wachtwoord wijzigen",
    removeFrom: "Hij wordt verwijderd van: {{boards}}.",
    lastKeyOn:
      "Dit is de laatste sleutel op: {{boards}}. Daarna is daar het wachtwoord nodig om via SSH in te loggen.",
    lastReadableKeyOn:
      "Dit is de laatste leesbare sleutel op: {{boards}}. Tenzij een onleesbare regel daar een werkende sleutel bevat, is dan het wachtwoord nodig om via SSH in te loggen.",
    result: {
      waiting: "wachten…",
      added: "klaar: sleutel toegevoegd",
      removed: "klaar: sleutel verwijderd",
      changed: "klaar: wachtwoord gewijzigd",
      already: "de sleutel was er al",
      absent: "de sleutel was er niet",
      absentAtRead: "de sleutel stond niet op dit board toen het werd gelezen",
      signedOut: "je aanmelding is verlopen: laad deze pagina opnieuw",
      noAnswer:
        "geen antwoord. De wijziging is MISSCHIEN doorgevoerd: controleer dit board voor je het opnieuw probeert.",
      skipped: "overgeslagen: {{reason}}",
      refused: "geweigerd: {{message}}",
      retryAt: "Probeer het na {{time}} opnieuw.",
    },
    reason: {
      loading: "het board werd nog gelezen",
      noAnswer: "het board antwoordde niet bij het lezen",
      factory: "het board heeft nog het fabriekswachtwoord",
      tooOld: "de firmware is te oud",
      readFailed: "het board kon niet worden gelezen",
      oldOrSignedOut: "de firmware is te oud, of de aanmelding is verlopen",
      signedOut: "je aanmelding is verlopen: laad deze pagina opnieuw",
    },
  },
} satisfies OptionalTranslations;

export default translations;
