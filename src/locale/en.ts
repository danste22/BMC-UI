const translations = {
  navigation: {
    dashboard: "Dashboard",
    nodes: "Nodes",
    powerControl: "Power Control",
    console: "Console",
    network: "Network",
    switch: "Switch",
    security: "Security",
    firmware: "Firmware",
    // The sidebar's three headings.
    sectionSystem: "System",
    sectionOther: "Other",
    docs: "Docs",
    github: "GitHub",
    cooling: "Cooling",
    maintenance: "Maintenance",
    // Kept so a bookmark or an old link still renders a label. The tabs
    // themselves are the list above.
    usb: "USB",
    flashNode: "Flash Node",
  },
  userNav: {
    language: "Language",
    theme: "Theme",
    themeSystem: "System",
    themeLight: "Light",
    themeDark: "Dark",
    logout: "Logout",
  },
  login: {
    header: "Login",
    username: "Username",
    password: "Password",
    remember: "Remember me",
    submit: "Login",
    passwordChanged: "Password changed. Sign in with the new password.",
    errorCredentials: "Invalid username or password",
    errorUnknown: "An error has occurred. Please try again later.",
  },
  certificate: {
    title: "Certificates",
    served: "This board's certificate",
    issuedBy: "Issued by {{issuer}}",
    expires: "Valid until {{date}}",
    key: "Key: {{key}}",
    names: "Names: {{names}}",
    sourceSelfSigned:
      "The board issued this certificate itself and reissues it 30 days before it expires, so it never serves an expired one. A browser will warn about it, because nothing else has any reason to trust it \u2014 and the serial console will refuse to connect, since a click-through exception does not cover its WebSocket.",
    sourceInstalled:
      "This certificate was installed, so the board will not touch it \u2014 including when it expires. Renewing it is yours to remember.",
    installHeading: "Install your own",
    installTitle: "Install your own certificate",
    installNote:
      "For a certificate from your own authority. A browser that already trusts that authority opens this board with no warning, and the serial console works.",
    certPlaceholder:
      "Paste the certificate in PEM form. Intermediates may follow it, leaf first.",
    keyPlaceholder: "Paste its private key in PEM form",
    notACertificate:
      "That does not look like a PEM certificate. A DER or PKCS#12 file has to be converted first.",
    certHoldsKey:
      "That box holds a private key as well as a certificate. Split them \u2014 the key belongs in the box below, and only there.",
    notAKey: "That does not look like a PEM private key.",
    install: "Install",
    installed: "Certificate installed.",
    installedNote: "It is being served now. Nothing was restarted.",
    installFailed: "The certificate was not installed",
    reset: "Use the board's own certificate",
    resetConfirm:
      "The installed certificate and its key are removed, and the board issues its own at once. Browsers will warn again, and the serial console will stop connecting. It takes effect on the next connection.",
    resetFailed: "The certificate was not removed",
    noRestartNote:
      "A change takes effect on the next connection. The board is not restarted and open sessions are not dropped, including this one.",
    ownCaNote:
      "A browser that trusts your own certificate authority needs no exception, and the serial console works.",
    ownCaGuide: "How to do it",
    sourceAcme:
      "The board got this certificate from your certificate authority (CA), and renews it by itself.",
    sourceAcmeOff:
      "This certificate came from your CA. Automatic certificates are off now, so nobody renews it. Turn them on again, or remove it.",
    sourceReplaced:
      "Automatic certificates will replace this uploaded certificate with one from your CA.",
    sourceWaiting:
      "The board uses its own certificate until your CA sends one.",
    locked:
      "Automatic certificates are on, so you cannot upload or remove a certificate here. Turn them off first.",
  },
  acme: {
    title: "Automatic certificates (ACME)",
    intro:
      "The board can get its certificate from your own certificate authority (CA) and renew it by itself.",
    port80: "The CA must reach this board on port 80.",
    on: "On",
    setUp: "Turn on automatic certificates (ACME)",
    directory: "CA address",
    names: "Names",
    hostName: "The host name of the board",
    lastSuccess: "Last success",
    lastAttempt: "Last attempt",
    nextAttempt: "Next attempt",
    never: "None",
    asking: "Asking the CA now…",
    unplanned: "No time planned yet",
    afterClock: "After the clock is set",
    clock:
      "Waiting for the clock. The board asks the CA only after its clock is set.",
    lastError: "Last error",
    readFailed:
      "The board did not give the state. If the certificate has just changed, reload this page.",
    turnOn: "Turn on",
    change: "Change settings",
    renew: "Renew now",
    turnOff: "Turn off",
    turnOffTitle: "Turn off automatic certificates?",
    turnOffConfirm:
      "The current certificate stays in use, but the board does not renew it any more. The board forgets its CA account and the EAB key.",
    onTitle: "Turn on automatic certificates",
    editTitle: "Settings of automatic certificates",
    urlField: "CA directory address",
    urlHint:
      "The board asks for a certificate for the key it already uses. The key the board makes itself is ECDSA P-384: a CA that allows only RSA refuses it.",
    caField: "Root certificate of the CA (PEM text)",
    caFile: "Choose a file",
    fileFailed: "The file could not be read.",
    namesField: "Names for the certificate",
    namesHint:
      "DNS names or IP addresses, one per line. Leave empty to use the host name of the board.",
    eabLegend: "External account binding (EAB), only if your CA asks for it",
    eabKeep: "Keep the stored key (key ID {{id}})",
    eabReplace: "Enter a new key",
    eabRemove: "Remove the stored key",
    keyId: "Key ID",
    hmacKey: "HMAC key",
    hmacHint: "The board never shows this key again after you save it.",
    replace: "Yes, replace the certificate that was uploaded to this board.",
    browserNote:
      "A browser that does not trust your CA shows a warning after the change. Add the root certificate of the CA to the browser first.",
    save: "Save changes",
    problems: {
      url: "Enter the directory address of your CA.",
      ca: "Add the root certificate of your CA.",
      privateKey:
        "That was a private key. It was not sent, and the box was cleared. Add the certificate only.",
      eabHalf: "Enter both the key ID and the HMAC key.",
      eabMoved:
        "The stored key belongs to the old CA address. Enter a new key, or remove it.",
      replace: "Tick the box to replace the uploaded certificate.",
    },
    turnedOn: "Automatic certificates are on.",
    saved: "Settings saved.",
    saveFailed: "The settings were not saved",
    renewFailed: "The renewal was not started",
    offFailed: "Automatic certificates were not turned off",
  },
  otlp: {
    title: "Log export (OpenTelemetry)",
    intro: "Send the board's logs to your log server over OTLP/HTTP.",
    on: "On",
    off: "Off",
    setUp: "Set up log export",
    change: "Change settings",
    enable: "Send the logs",
    endpoint: "Address (full URL)",
    exampleCollector: "OpenTelemetry collector:",
    exampleVictoria: "VictoriaLogs:",
    secretsNote:
      "Put secrets in a header, not in the address: the board shows the address and saves it in a settings backup.",
    caField: "CA certificate (PEM text)",
    caHint: "Optional. Leave empty to use the board's own list of CAs.",
    caStored: "A certificate is stored.",
    caRemove: "Remove certificate",
    caKeep: "Keep the stored certificate",
    caFile: "Choose a file",
    fileFailed: "The file could not be read.",
    headers: "Headers",
    headersStored: "Stored: {{names}}",
    headersKeep: "Keep the stored headers",
    headersReplace: "Replace them all",
    headersRemove: "Remove them",
    headerName: "Name",
    headerValue: "Value (secret)",
    headerAdd: "Add a header",
    headerDrop: "Remove header {{number}}",
    headerHint: "The board never shows a value again after you save it.",
    headersDropped:
      "The server or the CA changed, so the board will remove the stored headers. Enter them again.",
    plainText:
      "With http://, anyone on the network path can read the headers. Use https:// if you can.",
    kernel: "Send kernel messages too",
    test: "Send a test line",
    testing: "Sending a test line…",
    testOk: "The server accepted the test line.",
    testBad: "The test line was not accepted.",
    testStatus: "HTTP status: {{status}}",
    testBusy: "The board did not start the test. One may be running already.",
    testFailed: "The test did not run",
    waiting: "Waiting",
    sent: "Sent",
    dropped: "Dropped",
    lastSuccess: "Last success",
    lastError: "Last error",
    never: "None",
    readFailed: "The board did not give the state.",
    saved: "Log export settings saved.",
    saveFailed: "The settings were not saved",
    changedMeanwhile:
      "The settings changed meanwhile, so nothing was saved. Loading the new settings replaces what you entered here.",
    loadNew: "Load the new settings",
    saveAnyway: "Save anyway",
    caOtherHost:
      "The stored CA certificate stays, and the board then trusts no other. If the new server does not use it, choose “Remove certificate”.",
    problems: {
      url: "Enter a full address that starts with http:// or https://.",
      userInfo:
        "Take the user name and password out of the address. Put them in a header.",
      privateKey:
        "That was a private key. It was not sent, and the box was cleared. Add the certificate only.",
      headerHalf: "Enter both the name and the value of the header.",
      headerName: "A header name has no spaces and no colon.",
      headerTwice: "Each header name can be used once.",
    },
  },
  factoryPassword: {
    title: "This board is still using the password it shipped with",
    why: "It is printed in the quick-start guide and is the same on every board, so anyone who can reach this board can administer it. Until you change it, this is the only thing the board will do.",
    heading: "Choose a password for {{account}}",
    sshNote:
      "This is one account: the new password is also the SSH password for this board.",
  },
  access: {
    passwordTitle: "Password",
    passwordAccount:
      "For the {{account}} account; it is also the SSH password.",
    youAreGateway: "Signed in as {{name}} through the fleet gateway.",
    viaGatewayNote:
      "The gateway vouched for you with a certificate this board trusts; you are not holding its password.",
    currentPassword: "Current password",
    newPassword: "New password",
    repeatPassword: "Repeat the new password",
    tooShort: "At least 12 characters.",
    noMatch: "The two new passwords are different.",
    changePassword: "Change password",
    passwordChanged: "Password changed.",
    passwordFailed: "The password was not changed",
    passwordSavedNotReloaded:
      "The password was saved, but the page could not be reloaded.",
    sessionsNote:
      "The current password is required even when a gateway vouched for you. The change signs out every session on this board; sign in again with the new password.",
    trustedProxy: "Trusted proxy",
    trustedProxyActive: "active",
    noTrustAnchor:
      "No client certificate authority. Nothing may name an operator on this board's behalf, so only a password or a session token gets in.",
    caExpires: "Expires {{date}}",
    caBundle: "{{count}} certificates in the bundle; all are trusted.",
    identityHeader:
      "An operator's name is read from {{name}} ({{source}}), and only on a connection carrying a certificate from the CA above.",
    identityHeaderPlaceholder: "Header naming the operator (now: {{name}})",
    pemPlaceholder: "Paste a CA certificate in PEM form",
    storeCa: "Store this CA",
    removeCa: "Stop trusting any proxy",
    removeCaConfirm:
      "Every proxied session ends at the next reload, and the fleet will no longer reach this board. A password still works.",
    caStored: "Certificate authority stored.",
    caRemoved: "Certificate authority removed.",
    caFailed: "The certificate authority was not changed",
    reloadRequired: "It takes effect when the daemon reloads.",
    pinnedInConfig:
      "This is set in the board's config.yaml, which the daemon does not rewrite. Change it there.",
    cannotRemoveFromHere:
      "You are authenticated by this CA, so removing it here would end your own session. Do it from the board's own interface with a password.",
  },
  sshKeys: {
    title: "SSH keys",
    intro:
      "A key in this list logs in as root over SSH, with full control of the board.",
    tooOld:
      "This board's firmware is too old to manage SSH keys here. Update the firmware.",
    noKeys: "No keys.",
    noComment: "No comment",
    bits: "{{bits}} bit",
    options: "options",
    optionsNote:
      "The line starts with options, such as from= or command=, that can limit this key.",
    certAuthority: "cert-authority",
    certAuthorityNote:
      "This key does not log in itself. Every certificate it signed can.",
    unreadable:
      "Lines of the keys file that the board cannot read: {{count}} (line numbers: {{numbers}}). They were written by hand and are kept as they are.",
    listFailed: "The keys could not be read",
    add: "Add a key",
    addTitle: "Add an SSH key",
    field: "Public key (one line from a .pub file)",
    chooseFile: "Choose a .pub file",
    submit: "Add key",
    emptyInput: "Paste a public key, or choose a .pub file.",
    multiline: "This is more than one line. Add one key at a time.",
    privateKey:
      "That was a private key. It was not sent, and the field was cleared. Use the .pub file.",
    fileFailed: "The file could not be read.",
    added: "Key added.",
    already: "That key was there already.",
    addFailed: "Adding the key: the board reported a problem",
    remove: "Remove",
    removeNamed: "Remove the key {{name}}",
    removeTitle: "Remove this key?",
    lastKey:
      "This is the last key. After this, login over SSH needs the password.",
    lastReadableKey:
      "This is the last key the board can read. Unless one of the unreadable lines holds a key that works, login over SSH then needs the password.",
    removed: "Key removed.",
    removeFailed: "Removing the key: the board reported a problem",
  },
  // The Dashboard (Overview) page.
  dashboard: {
    unnamed: "No name",
    stateOn: "On",
    stateOff: "Off",
    poweredOnAgo: "Powered on {{duration}} ago",
    offSinceUnknown: "Off since: not reported",
    attnUpdate: "Firmware {{version}} is available",
  },
  info: {
    bmcStorage: "BMC storage",
    ariaStorageUtilization: "Storage utilization",
    backupButton: "Backup User Data",
    fanControl: "Fan Control",
    bmc: "BMC",
    rebootButton: "Reboot",
    reloadDaemonButton: "Reload Daemon",
    rebootModalTitle: "Do you want to reboot?",
    backupSuccess: "Successfully downloaded backup file.",
    backupFailed: "User data backup failed.",
    rebootSuccess: "The BMC is rebooting...",
    rebootFailed: "Failed to reboot BMC",
    reloadDaemonSuccess: "The BMC daemon is reloading...",
    reloadDaemonFailed: "Failed to reload BMC daemon",
    thermalCelsius: "{{value}} °C",
    thermalAbsent: "not detected",
    thermalUnavailable: "This BMC daemon does not report board temperature.",
    thermalNoSensors:
      "This board reports no thermal sensor, so there is no temperature to read.",
    thermalNoSensorsFan:
      "The fan runs at whatever it was last set to, with nothing to regulate against.",
    fanNone:
      "This board reports no fan it can control. A fan on a 2-pin header gets a constant 12 V: it runs at full speed and the BMC cannot see it.",
    fanAutomatic: "automatic",
    fanStep: "{{cur}} of {{max}}",
    fanStepLabel: "Step {{cur}} of {{max}}",
    fanGovernorNote:
      "The kernel regulates this fan from the board temperature. This daemon cannot pause it, so a setting here is undone at the governor's next poll, a few seconds later.",
    fanHeld: "governor paused",
    fanModeAutomatic: "Automatic",
    fanModeManual: "Manual",
    fanNotApplied: "The fan setting was not applied",
    fanTrips: "Fan steps up at",
    thermalTrips: "Temperature thresholds",
    tripCritical: "{{celsius}} °C critical",
    fanOverrideOff:
      "Hold the fan at a step you choose instead of letting the board regulate it.",
    fanOverrideOn:
      "The governor is paused. This fan will hold the step set here until Override is switched off or the board reboots.",
    fanOverrideCeiling:
      "If the board passes {{celsius}} °C the daemon hands the fan back on its own.",
    ariaFanOverride: "Pause the governor for fan {{device}}",
    fanReverted:
      "The board reset {{device}} to {{cur}} of {{max}} after it was set to {{requested}}.",
    ariaFanStep: "Fan {{device}} cooling step",
    boardInfo: "Board info",
    boardIp: "IP address",
    healthUptime: "Uptime",
    healthLoad: "Load",
    healthMemory: "Memory",
    healthTemperatureTerm: "Temperature",
    healthTemperature: "{{celsius}} °C",
    healthNand: "NAND",
    healthNandFree: "{{available}} of {{total}} eraseblocks free",
    healthNandFreeBytes: "{{size}} free",
    healthNandBad: "{{blocks}} bad",
    healthClock: "Clock",
    healthClockSynced: "synchronised",
    healthClockNotSynced: "not synchronised",
    healthClockUnknown: "sync state unknown",
    healthAbsent: "not detected",
    healthUnavailable: "This BMC daemon does not report board health.",
    ariaMemoryUtilization: "Memory utilization",
    fanDuty: "{{value}} % duty",
    fanAboveTrip: "above {{celsius}} °C",
    fanDutyNote:
      "Duty is the fan's power, from the board's own table of step levels. A board that reports no table shows the step instead.",
  },
  network: {
    networkInterfaces: "Network Interfaces",
    interface: "Interface",
    ipAddress: "IP address",
    macAddress: "MAC address",
    resetSwitchButton: "Reset the switch chip",
    resetSwitchConfirm:
      "This resets the on-board switch chip, not the BMC's address. Every port drops for a moment: the compute modules lose their link for a few seconds, and so may the BMC.",
    resetNetworkSuccess: "Network reset successful.",
    switchPortUp: "up",
    switchPortDown: "down",
    switchPortAbsent: "not detected",
    switchPortDuplexHalf: "half duplex",
    switchPortTraffic: "rx {{rx}} · tx {{tx}}",
    switchNotProbed: "Switch ports not detected",
    switchNotProbedDescription:
      "The BMC's switch driver did not probe the ports marked below. A compute module behind an unprobed node port has no network at all, while the BMC itself stays reachable, so nothing else on this page will look wrong.",
    switchNoPorts:
      "The BMC reported no switch ports at all. The switch driver is not running, which cuts every compute module off from the network while the BMC itself stays reachable.",
    switchPortsUnavailable:
      "This BMC daemon does not report switch port status.",
  },
  nodes: {
    powerOnTimeTerm: "Power-on time",
    flashNode: "Flash\u2026",
    restartButton: "Restart",
    openConsole: "Open console",
    moreActions: "More actions",
    editButton: "Edit",
    saveButton: "Save",
    ariaNodePowerToggle: "Toggle node {{nodeId}} power",
    node: "Node {{nodeId}}",
    module: "Module {{moduleId}}",
    nodeName: "Node name",
    moduleName: "Module name",
    consoleSpeed: "Console speed",
    baudValue: "{{baud}} baud",
    baudDefault: "default",
    consoleSpeedHint: "Must match the speed the module's system uses.",
    powerManagement: "Power Management",
    nodeOn: "Node {{nodeId}} was powered on.",
    nodeOff: "Node {{nodeId}} was powered off.",
    nodeRestarted: "Node {{nodeId}} was restarted.",
    pmError: "Error changing node state.",
    powerFailed: "The node's power was not changed",
    saveFailed: "The node details were not saved",
    persistSuccess: "Nodes information saved.",
    powerOffConfirmTitle: "Power off Node {{nodeId}}?",
    powerOnConfirmTitle: "Power on Node {{nodeId}}?",
    resetConfirmTitle: "Reset Node {{nodeId}}?",
    powerOffConfirmDescription:
      "This will shut down Node {{nodeId}}. Any running processes will be terminated.",
    powerOnConfirmDescription: "This will start up Node {{nodeId}}.",
    resetConfirmDescription:
      "This will forcefully restart Node {{nodeId}}. Any unsaved data will be lost.",
    dontAskAgain: "Don't ask again for node power operations",
    powerOnFor: "powered on {{duration}} ago",
    powerOff: "powered off",
    powerOnUnreadable: "power-on time not readable",
    linkUp: "link up",
    linkDown: "link down",
    linkAbsent: "switch port not detected",
    linkSpeed: "{{speed}} Mb/s",
    usbBootArmed: "armed for USB boot — will not boot from eMMC",
    usbBootArmedNote:
      "This module's USB-boot pin is held high, so it will stay silent at its next reboot; set its USB route to Device to clear it.",
    powerOnTimeNote:
      "Power-on time is a stamp the BMC writes when it switches a node on, not a probe of the running module, and it is measured against this browser's clock.",
  },
  connection: {
    rebooting:
      "The board is rebooting. This usually takes about {{expected}} seconds; {{elapsed}} so far. The page will come back on its own.",
    rebootingOverdue:
      "The board is still rebooting after {{elapsed}} seconds, which is longer than usual. Still waiting; the page will come back on its own when it answers.",
    lost: "The board stopped answering {{elapsed}} seconds ago, and nothing here asked it to. The page is still trying, and will come back on its own.",
    cameBack: "The board came back in {{seconds}} seconds.",
  },
  rebootNodes: {
    modalKeep:
      "The BMC restarts. The nodes keep running, but they lose their network for about half a minute. This page, the API and the consoles are away for the same time.",
    modal24:
      "The BMC restarts. The nodes lose their network for about half a minute, and this page, the API and the consoles are away for the same time. With firmware v2.65.0 or newer the nodes normally keep their power, but this is not certain on a Turing Pi 2 v2.4. Shut them down first if a power loss would do harm.",
    modalUnknown:
      "The BMC restarts. The nodes lose their network for about half a minute, and this page, the API and the consoles are away for the same time. On a Turing Pi 2 v2.5 the nodes keep their power. On a v2.4 this is not certain, so shut them down first if a power loss would do harm.",
    noteKeep:
      "The nodes keep running during a BMC restart, but they lose their network for about half a minute.",
    note24:
      "A BMC restart takes the nodes off the network for about half a minute. With firmware v2.65.0 or newer they normally keep their power, but this is not certain on a Turing Pi 2 v2.4; shut them down first if a power loss would do harm.",
    noteUnknown:
      "A BMC restart takes the nodes off the network for about half a minute. They keep their power on a Turing Pi 2 v2.5; on a v2.4 this is not certain, so shut them down first if a power loss would do harm.",
    upgradeKeep:
      "The BMC restarts and boots the staged image. The nodes keep running, but they lose their network for about half a minute. If the new image does not come up healthy the board reboots back onto the one it has now.",
    upgrade24:
      "The BMC restarts and boots the staged image. The nodes lose their network for about half a minute. With firmware v2.65.0 or newer they normally keep their power, but this is not certain on a Turing Pi 2 v2.4. Shut them down first if a power loss would do harm. If the new image does not come up healthy the board reboots back onto the one it has now.",
    upgradeUnknown:
      "The BMC restarts and boots the staged image. The nodes lose their network for about half a minute. On a Turing Pi 2 v2.5 they keep their power. On a v2.4 this is not certain, so shut them down first if a power loss would do harm. If the new image does not come up healthy the board reboots back onto the one it has now.",
  },
  storage: {
    unmounted:
      "Settings storage could not be mounted. The board is running on factory defaults, and nothing you change — password included — survives a reboot.",
    keyhold:
      "Safemode was requested at power-on (KEY1). Saved settings are not loaded; reboot without holding KEY1 to use them.",
    details: "Details",
    knownFaults: "Known faults and what they mean",
    rebootFirst:
      "A plain reboot may be enough if the failure was temporary; try that first. If the banner comes back, repair the storage.",
    repairButton: "Repair settings storage",
    rebooting: "Rebooting…",
    repairTitle: "Erase saved settings and repair storage?",
    repairRemoves:
      "This removes the settings volume that could not be mounted and reboots the BMC. The board comes back with factory settings (password turing).",
    repairErases:
      "The settings saved on that volume — network configuration, certificates, node names and app data — are permanently erased and cannot be recovered. They are not loading now, but they are still there until you do this.",
    repairTryReboot:
      "The mount may have failed only this once, so try a plain reboot first. Repair only if the banner comes back.",
    repairStarted:
      "The settings volume is being removed and the board is rebooting.",
    repairFailed: "Could not repair settings storage",
  },
  addressCard: {
    title: "IP address",
    mode: "Address mode",
    dhcp: "DHCP",
    static: "Static",
    addressLabel: "Address / prefix",
    gatewayLabel: "Gateway",
    dnsLabel: "Resolvers, comma-separated",
    searchLabel: "Search domain",
    incomplete: "Type the address with its prefix, like 192.168.1.20/24.",
    cannotCheck: "The board could not be asked about this address.",
    refusedQuestion:
      "The board refused the question rather than the address: {{reason}}",
    apply: "Apply",
    tryIt: "Try it",
    windowLabel: "Confirm within",
    windowRange: "s, {{min}}–{{max}}",
    discard: "discard changes",
    tryItNote:
      "Try it puts the address on the board and takes it back by itself unless you confirm — from this page, reloaded at the new address.",
    applyWarning:
      "This changes the address you are reaching the board at. This page will stop answering here. Open it at the new address and confirm within {{seconds}} seconds, or the board puts the old address back by itself.",
    applied: "Applied, and not yet kept",
    appliedNote:
      "Open this page at the new address and confirm before the window runs out, or it goes back.",
    applyFailed: "The address was not applied",
    pendingTitle: "{{address}} is waiting to be confirmed",
    pendingNoClock: "The window is running.",
    countdown: "{{seconds}} seconds left to confirm.",
    tryingNow: "You tried it. Nothing is kept until you confirm.",
    confirm: "Keep it",
    confirmed: "Kept. A reboot now comes back to this.",
    confirmFailed: "The address was not kept",
    revertNow: "Put the old one back now",
    confirmFromThere:
      "A confirmation counts only when it arrives at the new address — this page, reached there. From a shell on the board it proves nothing and is refused.",
    wasReverted:
      "The change at {{at}} was put back because it was not confirmed.",
    applyFailedRevert:
      "The change at {{at}} could not be applied, and the previous address was put back at once.",
    fileUnreadable:
      "The board's interfaces file could not be read. A confirmed change replaces the whole file and keeps a copy of it as /etc/network/interfaces.hand-written.<time>.",
    fileHandEdited:
      "The board's interfaces file was written by hand. A confirmed change replaces the whole file and keeps a copy of it as /etc/network/interfaces.hand-written.<time>.",
    fileKept: "The previous file was kept as {{path}}.",
    replaceTitle: "Replace the interfaces file?",
    replaceWarning:
      "The board's interfaces file was written by hand. A confirmed change replaces the whole file; a copy is kept as /etc/network/interfaces.hand-written.<time>.",
    revertFailed: "The old address was not put back",
    noBridgeTitle: "This board has no {{name}} bridge",
    noBridgeBody:
      "This page manages the {{name}} bridge only, so it is read-only here. The interfaces the board has are listed below. Change them over SSH, or restore the default layout with {{name}}.",
    defaultRoute: "default route",
    noAddress: "no address",
  },
  metrics: {
    portSettings: "Ports / VLANs",
    linkSpeedFor: "Link speed for {{port}}",
    autoSpeed: "Automatic",
    traffic: "Traffic",
    errors: "Errors & drops",
    macs: "MAC table",
    vlans: "VLANs",
    ingress: "Ingress",
    egress: "Egress",
    packets: "Packets",
    bytes: "Data volume",
    rxErrors: "RX errors",
    txErrors: "TX errors",
    crc: "CRC errors",
    rxDrops: "RX drops",
    txDrops: "TX drops",
    collisions: "Collisions",
    changes: "Link changes",
    port: "Port",
    all: "All ports",
    search: "Search MAC address",
    empty: "No matching entries",
    loading: "Loading metrics …",
    unavailable: "Metrics unavailable. Try again.",
    idle: "No link",
    rate: "Mbit/s",
    flowScale:
      "Line width shows download + upload per port. The switch sums incoming traffic across all ports, including node-to-node transfers.",
    flow: "Data flow",
    perspective:
      "RX = download, TX = upload. Nodes use the node perspective, GE ports the switch perspective.",
    counters:
      "Switch perspective · Total counters per port. CRC errors are included in RX errors. Drops are counted separately. If your own switch sends LLDP packets, the RX drops of GE0 and GE1 go up by about one every 30 seconds. That is harmless.",
    learned:
      "Learned unicast addresses. Entries may disappear after inactivity.",
    bond: "Uplink",
    independent: "Independent ports",
    backup: "Active Backup",
    activePort: "Active port",
    refresh: "Refresh",
    totals: "Totals",
    latest: "Latest",
    link: "Link",
    filter: "Filter by port",
    history: "History",
    noData: "No data",
    node: "Node",
    qos: "QoS & limits",
    intoSwitch: "Into the switch (Mbit/s)",
    outOfSwitch: "Out of the switch (Mbit/s)",
    qosDirections:
      "Into the switch is what a node sends, and what arrives from your network on GE0 and GE1. Out of the switch is the other way round.",
    trialElsewhere: "A change on “{{tab}}” is waiting to be confirmed.",
    showTrial: "Show it",
    refreshFailed: "Refresh failed. Showing the last known values.",
    macsTruncated:
      "Only the first 512 learned addresses are shown. Search covers these entries only.",
    qosChanged:
      "The QoS policy changed while you were editing. Review the current limits before applying your changes.",
    qosDiscard: "Discard draft and load current limits",
    qosExpired:
      "This QoS trial expired or was replaced. Check the current limits.",
    qosConflict:
      "Another network change is pending or the trial changed. Check its status and try again.",
    priority: "Priority",
    qosUnsupported: "QoS port limits are not supported by this firmware yet.",
    qosUnavailable: "QoS data is unavailable.",
    qosPending: "QoS test is pending ({{seconds}}s).",
    unlimited: "Unlimited",
    qosHint: "Priority 7 is highest.",
    qosPauseWarning:
      "If a node keeps sending above the limit, pause frames from the switch can stall the link. Sustained UDP traffic is especially vulnerable. TCP usually adjusts its sending rate. If the link becomes unstable, remove the limit or disable pause frames on the affected node with this command.",
    qosLowUplinkWarning:
      "A limit below 10 Mbit/s on GE0 or GE1 can cut off remote access to the BMC. Zero means unlimited.",
    qosLowUplinkAccept:
      "I understand the risk and want to test this low uplink limit.",
  },
  switchConfig: {
    title: "Switch",
    badgeFilteringOn: "VLAN filtering on",
    badgeFilteringOff: "VLAN filtering off",
    badgeStpOn: "STP on",
    badgeStpOff: "STP off",
    badgeLagOn: "LACP on",
    oneNetwork:
      "All ports share one network. The VLAN columns apply once filtering is on.",
    port: "Port",
    link: "Link",
    traffic: "Traffic",
    untagged: "Untagged",
    tagged: "Tagged",
    untaggedOn: "Untagged VLAN on {{port}}",
    taggedOn: "Tagged VLANs on {{port}}",
    none: "none",
    never: "—",
    bmcUntaggedOnly:
      "This board reads untagged frames only, so a tag here would be traffic it cannot see.",
    thisBoard: "this board",
    lacpUplink: "LACP uplink",
    bondSlave: "bond slave",
    backupHint:
      "ge0 is preferred at startup. The switch forwards on one port at a time. After failover, ge1 stays active until its link fails.",
    bondSlaveHint:
      "Put uplink VLANs on bond0. Its members ge0 and ge1 carry no VLANs of their own.",
    startFrom: "Start from",
    lacpShort: "LACP uplink (bond0)",
    lacp: "Bundle ge0 and ge1 into one 802.3ad link. The switch at the other end needs LACP on both ports. Off: two independent uplinks.",
    handWritten:
      "This board's network file (/etc/network/interfaces) was written by hand, and {{mode}} needs bond0 declared in it so that a reboot can bring the bond up. A confirmed {{mode}} change replaces the whole file and keeps a copy as /etc/network/interfaces.hand-written.<time>. Or leave {{mode}} off and keep your file.",
    replaceHandWritten: "Replace my hand-written network file",
    bondExists:
      "bond0 already exists on this board, and the board did not create it (a hand-written network file, or an earlier run). Creating it again would fail, so nothing was changed. Remove bond0, or keep managing it by hand and use independent uplinks.",
    filtering:
      "Look at VLANs (off means one flat network, whatever the table says)",
    spanningTree:
      "Spanning tree, so two uplinks into the same network cannot form a loop",
    spanningTreeLag:
      "Spanning tree is off because bond0 is a single logical uplink.",
    names: "Names for these VLANs",
    vlanNumber: "VLAN {{vid}}",
    unnamed: "unnamed",
    notNumbers: "Something in the table is not a VLAN number.",
    cannotCheck:
      "This board cannot check a configuration before it is applied.",
    refusedQuestion:
      "The board refused the question rather than the layout: {{reason}}",
    windowLabel: "Confirm within",
    windowRange: "s, {{min}}–{{max}}",
    confirmFromHere:
      "Confirm from the browser or machine you reach this board with — that is the proof. A confirmation sent from a shell on the board itself proves nothing, and the board refuses it.",
    apply: "Apply",
    applyWarning:
      "This changes the switch you are connected through. The change is applied but NOT kept: if this page cannot reach the board within about {{seconds}} seconds, the board puts the previous configuration back by itself. If that happens, nothing is broken — reload and try again.",
    applied: "Applied, and not yet kept.",
    appliedNote: "Confirm it before the window runs out, or it goes back.",
    applyFailed: "The configuration was not applied",
    pendingTitle: "A change is waiting to be confirmed",
    waitingForUplink:
      "The countdown has not started: the uplink is not forwarding yet. Spanning tree holds a port for its own delay before it passes traffic.",
    countdown: "{{seconds}} seconds left to confirm.",
    confirm: "Keep it",
    confirmed: "Kept. A reboot now comes back to this.",
    confirmFailed: "The change was not kept",
    revertNow: "Put the old one back now",
    revertFailed: "The old configuration was not put back",
    wasReverted:
      "Your change at {{at}} was put back because it was not confirmed in time.",
    oneAtATime: "Confirm or revert the waiting change before applying another.",
    edit: "Edit",
    filteringShort: "VLAN filtering",
    stpShort: "Spanning tree (STP)",
    filteringOnNote: "Each port only reaches the VLANs listed on it.",
    presetPlaceholder: "Start from a preset…",
  },
  console: {
    inputTerm: "Typing here",
    header: "Serial console",
    nodeSelect: "Node",
    readerTask: "Reader task",
    readerRunning: "running",
    readerInitialized: "not started",
    readerStopped: "stopped",
    readerUnknown: "not reported",
    readerUnavailable: "This BMC daemon does not report serial reader status.",
    readerNote:
      "This is the state of the daemon's own UART reader, not the module's. A module that is powered off, or booted and silent, has a reader in the same state as one that is mid-boot.",
    stateConnecting: "connecting",
    stateOpen: "connected",
    stateClosed: "closed",
    stateFailed: "not connected",
    negotiated: "as {{protocol}}",
    closeCode: "close code {{code}}",
    closeCodeReason: "close code {{code}}: {{reason}}",
    reconnectButton: "Reconnect",
    clearButton: "Clear",
    redrawButton: "Redraw",
    noSession:
      "There is no session token to authenticate the console with. Log out and back in.",
    failed: {
      certificate:
        "Your browser does not trust this board's certificate. The rest of this page works because you accepted the warning, and that acceptance does not extend to a WebSocket \u2014 which is what the console is. Two fixes: trust the board's certificate authority in your browser, or reach the board through the fleet, where TLS ends on a certificate your browser already trusts.",
      session:
        "The board refused this session. Sign in again; the console was refused for the same reason as everything else on this page.",
      daemon:
        "This board's daemon is too old to serve the console. Update the firmware and the console will work; nothing about your certificate or your session is wrong.",
      unreachable:
        "The board did not answer at all, so the console is not the problem. It may be rebooting, or off the network.",
    },
    failedHint:
      "A browser does not say why a WebSocket handshake failed, so all of these arrive here as a close with no reason. If the rest of this page works, the usual cause is the board's certificate: a browser will not open a WebSocket to a certificate it does not trust, and accepting the warning on the page does NOT extend to this connection. Trust the board's authority, or reach it through the fleet, where TLS ends on a certificate your browser already trusts. The other two causes are a rejected session token and a daemon too old to serve this endpoint.",
    inputNote:
      "Keys go to the module exactly as typed, including Ctrl-C, Tab and the arrow keys. The HTTP writer below always adds a line ending, so it cannot send those: use it from scripts, not at a boot prompt.",
    ariaTerminal: "Serial console for node {{nodeId}}",
    restTitle: "The line-oriented alternative",
    restIntro:
      "The same UART is reachable over plain HTTP, without a WebSocket:",
    restRead: "returns the node's whole 16 KiB buffer.",
    restWrite: "writes one line.",
    localIntro:
      "On the BMC itself, /dev/ttyNodeN is the node's shared console, where N is the node number (1 to 4). It shows exactly what this page shows, and a local tool can type into it:",
    localSpeed:
      "The speed is set in the node's settings (Power Control, Edit), not by the tool.",
    wrongSpeed:
      "This looks like the wrong console speed. RK1 uses 1500000, CM4 and most others 115200.",
    wrongSpeedNow: "This node is set to {{baud}} baud.",
    wrongSpeedHow:
      "Set the console speed for node {{nodeId}} under Power Control, Edit.",
    wrongSpeedAction: "Open Power Control",
    speedChange: "change",
  },
  usb: {
    header: "USB route",
    modeSelect: "USB mode",
    nodeSelect: "Connected node",
    submitButton: "Change",
    changeSuccessTitle: "USB mode changed",
    changeSuccessMessage: "USB mode changed successfully.",
    changeFailedTitle: "USB mode change failed",
    mode: {
      definitionsTitle: "USB mode definitions",
      usageWord: "Usage",
      host: "Host",
      hostDefinition: "Turns the USB_OTG port power on.",
      hostUsage:
        "Use when you want to connect USB devices (like keyboard, mouse, USB drive, etc) through the USB_OTG port to supported modules.",
      device: "Device",
      deviceDefinition: "The default mode. Turns the USB_OTG power off.",
      deviceUsage: "Use in any other case.",
      flash: "Flash",
      flashDefinition:
        "Turns the module into flashing mode and sets the USB_OTG into device mode.",
      flashUsage: "Use to flash the module using USB_OTG port.",
      usbNode1: "Node 1 USB-A compatibility mode",
      usbNode1Definition:
        "By selecting this option the primary USB interface of Node 1 gets routed to the USB-A port. Some modules don't have a secondary interface, such as Raspberry Pi CM4's and will therefore not work.",
      usbNode1Usage:
        "Use this option if USB devices are not detected when plugging in.",
    },
  },
  firmwareUpgrade: {
    firmwareSlots: "Firmware Slots",
    promotionPassed: "Passed",
    promotionRolledBack: "Rolled back",
    promotionUnknown: "Recorded",
    statusCurrent: "Up to date",
    statusUpdate: "Update available · {{version}}",
    uploadButton: "Upload .tpu",
    sourcesButton: "Sources",
    colVersion: "Version",
    colSource: "Source",
    colChecksum: "Checksum",
    showAllVersions: "Show all {{count}} versions",
    slotNothingStaged: "nothing staged",
    slotRunning: "Running",
    slotRollback: "Rollback",
    slotVolumeId: "id {{id}}",
    slotVersionUnreadable: "version not readable",
    slotMissing: "not reported",
    slotNextboot: "Next boot",
    slotStagedUnknown: "could not be read",
    slotStagedTitle: "An update is staged",
    slotStagedDescription:
      "The next reboot will start the other slot. Until then the board keeps running the firmware listed below.",
    slotStagedDescriptionNamed:
      "The next reboot will start {{version}}. Until then the board keeps running the firmware listed below.",
    slotStagedUnnamed: "recorded without a name",
    availableTitle: "Available firmware",
    checkNow: "Check now",
    checkedAt: "checked {{at}}",
    checking: "checking the sources now",
    releaseNotes: "Notes",
    parkButton: "Upload to the SD card",
    parkModalTitle: "Upload this image to the card?",
    parkModalDescription:
      "The image is written to the SD card and nothing else happens: no reboot, and nothing staged. It then appears in the list above, where you can install it like any other version.",
    statusUpdateInstall: "Install {{version}}",
    checkingStale:
      "Still checking — the list may be out of date. Reload later.",
    confirmFrom: "Installs from {{source}} ({{repo}}).",
    statusUpdateNoSource:
      "No configured source is {{repo}}, so this cannot be installed from here.",
    confirmNotListed:
      "The list below does not have this version yet. The board will fetch it straight from {{source}}.",
    directButton: "Upload and install",
    directModalTitle: "Install this image?",
    directModalDescription:
      "The image is written to the spare slot and staged for the next boot. Nothing changes until you reboot. If an update is already staged, the board refuses: cancel it first.",
    directNoCard:
      "This board has no usable SD card, so the image cannot be kept for later. It is installed straight away: written to the spare slot and staged for the next boot. Nothing changes until you reboot.",
    installDirectly: "Install directly instead",
    dismiss: "Dismiss",
    successStaged: "Image staged for the next boot",
    successStagedMessage:
      "Nothing changes until you reboot; the Reboot to apply button is in the panel above.",
    rebootToApply: "Reboot to apply",
    unstageButton: "Cancel staged update",
    unstageModalTitle: "Cancel the staged update?",
    unstageModalDescription:
      "The next reboot will keep the firmware that is running now. The image already written to the spare slot stays there until the next install replaces it.",
    unstageModalDescriptionNamed:
      "{{version}} will not be started by the next reboot: the board keeps the firmware that is running now. The image already written to the spare slot stays there until the next install replaces it.",
    unstageConfirm: "Cancel update",
    unstageKeep: "Keep it staged",
    unstageFailed: "The staged update was not cancelled",
    unstageSuccess: "Staged update cancelled",
    unstageSuccessMessage:
      "The next reboot keeps the firmware that is running.",
    runningIs: "running {{version}}",
    availableError: "The available firmware could not be read from this board.",
    sourceUnreadable: "This source returned nothing usable: {{reason}}",
    sourceEmpty: "This source offers nothing.",
    showFewer: "show fewer",
    install: "Install",
    installFailed: "The install was refused. Nothing has been staged.",
    installStaged:
      "Staged. Reboot when you are ready; the board checks the image before keeping it.",
    installing: "Installing\u2026",
    installingNow:
      "Installing {{version}}: the board downloads the image, checks its sum and writes it to the spare slot. About {{expected}} s; {{elapsed}} s so far. Nothing is armed until it says staged.",
    installingOverdue:
      "Still installing {{version}} after {{elapsed}} s. A slow link takes longer; the board says when it is done, and nothing is armed until then.",
    keepPageOpen:
      "Keep this page open until it says staged. Reloading or closing the tab ends the request that carries the answer.",
    uploadCanClose:
      "You can close this window; the progress stays on the page. Keep the page open until the upload is done.",
    installConfirm: "Install",
    installDismiss: "Do not install",
    relationCurrent: "running now",
    relationNewer: "newer",
    relationOlder: "older",
    prerelease: "pre-release",
    trustVerified: "checksum verified",
    trustTls: "no checksum published \u2014 TLS only",
    trustUnverified: "unverified",
    confirmTitle: "Install {{version}}?",
    confirmUpgrade:
      "It is written to the spare slot and taken on the next reboot. Nothing changes until you reboot.",
    confirmDowngrade:
      "This is OLDER than what is running. Installing it goes backwards.",
    confirmUnknown:
      "This cannot be compared with the running version, so it may be older.",
    confirmUnverified:
      "This image has no publisher checksum to verify it against.",
    sourcesTitle: "Firmware sources",
    sourcesSave: "Save sources",
    sourcesDescription:
      "Where this board looks for firmware. Stored on the overlay, so the list survives an upgrade.",
    sourcesRejected:
      "The sources were refused. Check the location format for each kind.",
    sourceLabel: "Name",
    sourceKind: "Kind",
    sourceLocation: "Location",
    sourceEnabled: "enabled",
    sourceAdd: "Add a source",
    sourceRemove: "Remove this source",
    sourceHelpGithub:
      "owner/repo. Releases are listed from GitHub and checked against the publisher's SHA256SUMS.",
    sourceHelpHttp:
      "The DIRECTORY holding version folders \u2014 <prefix>/<version>/<image>.tpu \u2014 not a link to an image. Checksums are used when the publisher ships them; some publish none.",
    sourceHelpLocal:
      "An absolute path scanned for .tpu files. Uploads land here. The filename supplies the version.",
    updateStable: "Stable channel",
    updateEdge: "Edge channel",
    updateUnavailable:
      "could not be checked — the board may have no route to GitHub",
    slotPromotion: "Last promotion",
    slotsUnavailable: "This BMC daemon does not report firmware slots.",
    slotsAbsent:
      "This board does not report an A/B firmware layout, so there is no second slot and nothing to roll back to.",
    slotRollbackNote:
      "The rollback volume is not mounted, so its version cannot be read from a running system. The volume and its size are everything the board reports about it.",
    slotPromotionNote:
      "Promotion is the verdict the board's own health gate reached the last time it booted. A board that failed its checks and put itself back on the previous firmware says so here and nowhere else.",
    fileInput: ".tpu or .tpu.xz file",
    checksumPending: "Calculating SHA-256…",
    checksumFailed:
      "Could not calculate SHA-256. Enter an expected checksum or leave the field blank to continue without one.",
    shaInput: "SHA-256 (optional)",
    checksumInvalid: "Enter a SHA-256 checksum with 64 hexadecimal characters.",
    checksumMismatch: "The entered SHA-256 does not match the selected file.",
    ariaProgress: "Firmware upgrade progress",
    uploading: "Uploading BMC firmware...",
    writing: "Writing firmware to BMC...",
    success: "Image parked on the SD card",
    successMessage:
      "It is now listed under SD card in the version list below, where you can install it.",
    uploadFailed: "Failed to upload the BMC firmware",
    writtenData: "{{written}} written",
    error: "An error has occurred",
  },
  sdCard: {
    pickerTitle: "Choose an image from the SD card",
    pickerNote:
      "What is on the board's own card. Whether a file can be written to a module is the daemon's answer, not a guess from its name.",
    usage: "{{free}} free of {{total}} on the card.",
    loading: "Reading the card\u2026",
    unavailable:
      "This daemon cannot list the card. Listing arrived in bmcd 2.34.0; upgrade the firmware to use this.",
    empty: "Nothing on the card.",
    noneFlashable:
      "Nothing on the card can be written to a module. Show everything to see why.",
    colName: "Path on the card",
    colSize: "Size",
    colState: "Can be flashed",
    flashable: "yes",
    notFlashable: "no",
    choose: "Choose",
    showAll: "Show everything",
    showFlashable: "Show only what can be flashed ({{count}})",
    browse: "Choose from the SD card\u2026",
    chosen: "From the SD card: {{path}}",
    clear: "Clear",
  },
  flashNode: {
    header: "Flash a node",
    nodeSelect: "Node",
    fileInput: "File (remote or local)",
    shaInput: "SHA-256 (optional)",
    skipCrc: "Skip CRC",
    submitButton: "Install OS",
    ariaProgress: "Flashing progress",
    flashModalTitle: "Install OS Image",
    flashModalDescription:
      "You are about to overwrite a new image to the selected node.",
    uploading: "Transferring image to node {{nodeId}}...",
    flashing: "Flashing image to node {{nodeId}}...",
    flashingCrc: "Checking CRC and flashing image to node {{nodeId}}...",
    transferRefused: "The image was not transferred",
    transferFailed: "Failed to transfer the image to node {{nodeId}}",
    success: "Flashing successful",
    successMessage: "Image flashed successfully to the node",
  },
  settings: {
    hostnameTitle: "Hostname",
    hostnameNote:
      "Letters, digits, and hyphens only; no dots. Used as the hostname, mDNS name, and metrics instance label.",
    hostnameNextBoot: "after the next reboot: {{name}}",
    hostnameConfirmTitle: "Rename this board?",
    hostnameConfirm:
      "Renaming to {{name}} changes the instance label on every metrics series, so a Prometheus history will not follow this board across the rename. Renaming back does not undo it.",
    hostnameRenamed: "renamed to {{name}}",
    timeTitle: "Time",
    timeServers: "NTP servers",
    timeBoardTime: "Board time",
    timeBadgeSynced: "Synchronised",
    timeBadgeNotSynced: "Not synchronised",
    timeBadgeUnknown: "Unknown",
    timeNote:
      "Comma-separated, in preference order; the first is preferred. Leave empty for the pool the firmware ships with.",
    timePlaceholder: "192.168.1.1, pool.ntp.org",
    timeNotConfigurable:
      "This firmware cannot take a server list: its chrony configuration has no sourcedir. Upgrade the firmware first.",
    timeUnknown: "the clock's state could not be read",
    timeStratum: "stratum {{stratum}}",
    timeOffset: "offset {{value}} {{unit}}",
    timeSaved: "time servers saved",
    timeCleared: "cleared; back to the pool this firmware ships with",
    syslogTitle: "Collector",
    syslogIntro: "Send this BMC's system log to a collector.",
    syslogEnable: "Send the system log",
    syslogHost: "Host",
    syslogHostPlaceholder: "logs.example, 203.0.113.10, or [2001:db8::1]",
    syslogPort: "Port",
    syslogProtocol: "Protocol",
    syslogProtocolUdp: "UDP",
    syslogProtocolTcp: "TCP",
    syslogHostBad:
      "The host is a hostname, an IPv4 address, or an IPv6 address in brackets.",
    syslogPortBad: "The port is a number from 1 to 65535.",
    syslogNote:
      "The collector is not authenticated, and the lines are plaintext. A name typed at a failed login is in that log. UDP can lose boot lines; TCP avoids most of that.",
    syslogSaved: "collector settings saved",
    syslogDisabled: "collector disabled; last host kept",
    configTitle: "Backup and restore",
    configExport: "Back up",
    configImport: "Restore…",
    configNote: "hostname, time servers, firmware sources and node names",
    configUnreadable: "that file could not be read",
    configImportConfirmTitle: "Apply these settings?",
    configImportConfirm:
      "Each setting is applied on its own and reported separately. There is no undo, and a partial apply leaves the board part-configured rather than unchanged.",
    configApplied: "applied",
    configSkipped: "skipped",
    configFailed: "FAILED",
    rebootStaged: "A firmware update is staged. This reboot will start it.",
    rebootStagedNamed:
      "A firmware update is staged: this reboot will start {{version}}.",
  },
  about: {
    boardModel: "Board model",
    boardSerial: "Board serial",
    hostname: "Hostname",
    firmwareVersion: "Firmware version",
    daemonVersion: "Daemon version",
    unavailable: "version unavailable",
    buildTime: "Build time",
    buildVersion: "Build version",
    buildrootRelease: "Buildroot release",
    kernel: "Linux kernel",
    apiVersion: "API version",
    bmcUI: "BMC UI",
    software: "Software",
    ariaCopy: "Copy {{value}}",
    copied: "Copied",
  },
  ui: {
    aboutThis: "About {{subject}}",
    readMore: "Read more",
    save: "Save",
    cancel: "Cancel",
    continue: "Continue",
    reboot: "Reboot",
    selectPlaceholder: "Select...",
    pageNotFound: "Page Not Found",
    backToHome: "Back to home",
    ariaPasswordVisibility: "Toggle password visibility",
    ariaUploadFile: "Upload file",
    durationDays: "{{value}} d",
    durationHours: "{{value}} h",
    durationMinutes: "{{value}} m",
    durationSeconds: "{{value}} s",
    staleBundle:
      "The interface was updated. Reload the page to use the new version.",
    reloadPage: "Reload",
    requestFailed: "The change was not applied",
    boardDidNotAnswer: "The board did not answer",
    changeMayHaveApplied:
      "The change may or may not have been applied. Check the current state before you try again.",
  },
  // Strings that exist only on the fleet. A board page that already says the
  // same thing is used instead, and the other locales fall back to these.
  fleet: {
    reaching: "reaching it…",
    reachingNamed: "Reaching {{name}}…",
    unreachable:
      "did not answer. It may be rebooting, or off the management network.",
    tabFailed:
      "This tab could not be shown for {{name}}. The board may be rebooting, or off the management network.",
    tryAgain: "Try again",
    open: "Open",
    bmcdOlder:
      "bmcd {{version}} is older than the {{bound}} this build was tested against.",
    bmcdNewer:
      "bmcd {{version}} is newer than the {{bound}} this build was tested against.",
    readingsIncomplete:
      "Readings may be incomplete; nothing here is a lie, but some of it may be absent.",
    ariaPowerNode: "Power node {{nodeId}} on {{board}}",
  },
  // SSH keys and the password on several boards at once.
  fleetAccess: {
    title: "Keys and password",
    intro:
      "SSH keys and the password, on several boards at once. Every board answers for itself.",
    boards: "Boards",
    boardsHint:
      "Changes go to the selected boards. If some of them fail or are skipped, only those stay selected, so that a second try reaches only them.",
    selectOne: "Select at least one board.",
    notOnSelected: "No selected board has this key.",
    noneAnswered:
      "No board answered. Your sign-in may have ended: load this page again.",
    selectAll: "Select all",
    selectNone: "Select none",
    readAgain: "Read again",
    running: "Working on the boards…",
    state: {
      loading: "reading…",
      ready: "ready",
      factory:
        "still on its factory password: only the password can be changed",
      tooOld: "firmware too old for SSH keys",
      noAnswer: "no answer",
      failed: "could not be read:",
      oldOrSignedOut:
        "firmware too old for SSH keys, or your sign-in has ended",
      signedOut: "your sign-in has ended: load this page again",
    },
    notCounted: "The keys of these boards are not in this list: {{boards}}.",
    onBoards: "On: {{boards}}",
    missingOn: "Missing on: {{boards}}",
    differs: "The boards do not hold the same line for this key.",
    addKey: "Add to the selected boards",
    passwordIntro:
      "For the root account of each selected board. It is the password of the web page and of SSH on each board. Wrong tries can make a board refuse you for a while.",
    addResults: "Adding the key",
    removeResults: "Removing the key {{fingerprint}}",
    passwordResults: "Changing the password",
    removeFrom: "It is removed from: {{boards}}.",
    lastKeyOn:
      "This is the last key on: {{boards}}. After this, login over SSH there needs the password.",
    lastReadableKeyOn:
      "This is the last key that can be read on: {{boards}}. Unless an unreadable line there holds a key that works, login over SSH then needs the password.",
    result: {
      waiting: "waiting…",
      added: "done: key added",
      removed: "done: key removed",
      changed: "done: password changed",
      already: "the key was there already",
      absent: "the key was not there",
      absentAtRead: "the key was not on this board when it was read",
      signedOut: "your sign-in has ended: load this page again",
      noAnswer:
        "no answer. The change MAY have been made: check this board before you try again.",
      skipped: "skipped: {{reason}}",
      refused: "refused: {{message}}",
      retryAt: "Try again after {{time}}.",
    },
    reason: {
      loading: "the board was still being read",
      noAnswer: "the board did not answer when it was read",
      factory: "the board is still on its factory password",
      tooOld: "the firmware is too old",
      readFailed: "the board could not be read",
      oldOrSignedOut: "the firmware is too old, or the sign-in has ended",
      signedOut: "your sign-in has ended: load this page again",
    },
  },
};

export default translations;

export type Translations = typeof translations;

/**
 * A missing key, at any depth, falls back to English. A present section does
 * not have to repeat every English string.
 */
type DeepPartial<T> = T extends object
  ? { [K in keyof T]?: DeepPartial<T[K]> }
  : T;

export type OptionalTranslations = DeepPartial<Translations>;
