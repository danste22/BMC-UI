import { type OptionalTranslations } from "@/locale/en";

const translations = {
  navigation: {
    dashboard: "Panel",
    network: "Red",
    security: "Seguridad",
    nodes: "Nodos",
    powerControl: "Control de energía",
    console: "Consola",
    flashNode: "Instalar SO",
    // The sidebar's three headings.
    sectionSystem: "Sistema",
    sectionOther: "Otros",
    docs: "Documentación",
    cooling: "Refrigeración",
    maintenance: "Mantenimiento",
  },
  userNav: {
    language: "Lenguaje",
    theme: "Tema",
    themeSystem: "Sistema",
    themeLight: "Claro",
    themeDark: "Oscuro",
    logout: "Cerrar Sesión",
  },
  login: {
    header: "Iniciar Sesión",
    username: "Nombre de usuario",
    password: "Contraseña",
    remember: "Recuérdame",
    submit: "Iniciar Sesión",
    passwordChanged:
      "Contraseña cambiada. Inicia sesión con la nueva contraseña.",
    errorCredentials: "Nombre de usuario o contraseña inválidos",
    errorUnknown: "Ha ocurrido un error. Intenta nuevamente más tarde.",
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
    unnamed: "Sin nombre",
    stateOn: "Encendido",
    stateOff: "Apagado",
    poweredOnAgo: "Encendido hace {{duration}}",
    offSinceUnknown: "Apagado desde: no informado",
    attnUpdate: "Firmware {{version}} disponible",
  },
  info: {
    fanAboveTrip: "por encima de {{celsius}} °C",
    bmcStorage: "Almacenamiento del BMC",
    ariaStorageUtilization: "Utilización de almacenamiento",
    backupButton: "Respaldar Datos de Usuario",
    fanControl: "Control de Ventilador",
    rebootButton: "Reiniciar",
    reloadDaemonButton: "Recargar Daemon",
    rebootModalTitle: "¿Desea reiniciar?",
    backupSuccess: "Archivo de respaldo descargado con éxito.",
    backupFailed: "Error al respaldar datos de usuario.",
    rebootSuccess: "El BMC se está reiniciando...",
    rebootFailed: "Error al reiniciar BMC",
    reloadDaemonSuccess: "El daemon BMC se está recargando...",
    reloadDaemonFailed: "Error al recargar el daemon BMC",
    thermalAbsent: "no detectado",
    thermalUnavailable:
      "Este daemon del BMC no informa la temperatura de la placa.",
    thermalNoSensors:
      "Esta placa no informa ningún sensor térmico, así que no hay temperatura que leer.",
    thermalNoSensorsFan:
      "El ventilador funciona al último valor establecido, sin nada que regular.",
    fanNone:
      "Esta placa no informa ningún ventilador que pueda controlar. Un ventilador en un conector de 2 pines recibe 12 V constantes: funciona a velocidad máxima y el BMC no puede verlo.",
    fanAutomatic: "automático",
    fanStep: "{{cur}} de {{max}}",
    fanStepLabel: "Paso {{cur}} de {{max}}",
    fanGovernorNote:
      "El kernel regula este ventilador según la temperatura de la placa. Este daemon no puede pausarlo, así que un ajuste aquí se deshace en el siguiente sondeo del regulador, unos segundos después.",
    fanHeld: "regulador en pausa",
    fanModeAutomatic: "Automático",
    fanNotApplied: "No se aplicó el ajuste del ventilador",
    fanTrips: "El ventilador sube a",
    thermalTrips: "Umbrales de temperatura",
    tripCritical: "{{celsius}} °C crítico",
    fanOverrideOff:
      "Mantener el ventilador en el nivel que elijas en lugar de que la placa lo regule.",
    fanOverrideOn:
      "El regulador está en pausa. Este ventilador mantendrá el nivel fijado aquí hasta que se desactive Anular o se reinicie la placa.",
    fanOverrideCeiling:
      "Si la placa supera los {{celsius}} °C, el daemon devuelve el ventilador al regulador por su cuenta.",
    ariaFanOverride: "Pausar el regulador del ventilador {{device}}",
    fanReverted:
      "La placa restableció {{device}} a {{cur}} de {{max}} después de ajustarlo a {{requested}}.",
    ariaFanStep: "Nivel de refrigeración del ventilador {{device}}",
    boardInfo: "Información de la placa",
    boardIp: "Dirección IP de la placa",
    healthUptime: "Tiempo activo",
    healthLoad: "Carga",
    healthMemory: "Memoria",
    healthTemperatureTerm: "Temperatura",
    healthNandFree: "{{available}} de {{total}} bloques de borrado libres",
    healthNandFreeBytes: "{{size}} libres",
    healthNandBad: "{{blocks}} defectuosos",
    healthClock: "Reloj",
    healthClockSynced: "sincronizado",
    healthClockNotSynced: "no sincronizado",
    healthClockUnknown: "estado de sincronización desconocido",
    healthAbsent: "no detectado",
    healthUnavailable: "Este demonio BMC no informa del estado de la placa.",
    ariaMemoryUtilization: "Uso de memoria",
    fanDuty: "{{value}} % de ciclo",
    fanDutyNote:
      "El ciclo es la potencia del ventilador, según la tabla de niveles de la propia placa. Una placa que no informa la tabla muestra el paso en su lugar.",
  },
  network: {
    networkInterfaces: "Interfaces de Red",
    interface: "Interfaz",
    ipAddress: "Dirección IP",
    macAddress: "Dirección MAC",
    resetSwitchButton: "Restablecer el chip del switch",
    resetSwitchConfirm:
      "Esto restablece el chip del switch integrado, no la dirección del BMC. Todos los puertos caen un instante: los módulos pierden el enlace unos segundos, y el BMC también puede perderlo.",
    resetNetworkSuccess: "Restablecimiento de red exitoso.",
    switchPortUp: "conectado",
    switchPortDown: "desconectado",
    switchPortAbsent: "no detectado",
    switchPortDuplexHalf: "semidúplex",
    switchNotProbed: "Puertos del switch no detectados",
    switchNotProbedDescription:
      "El controlador del switch del BMC no detectó los puertos marcados abajo. Un módulo de cómputo detrás de un puerto de nodo no detectado no tiene red alguna, mientras que el BMC sigue siendo accesible, por lo que nada más en esta página parecerá incorrecto.",
    switchNoPorts:
      "El BMC no informó ningún puerto del switch. El controlador del switch no está funcionando, lo que deja a todos los módulos de cómputo sin red mientras el BMC sigue siendo accesible.",
    switchPortsUnavailable:
      "Este daemon del BMC no informa el estado de los puertos del switch.",
  },
  nodes: {
    powerOnTimeTerm: "Hora de encendido",
    flashNode: "Flashear…",
    restartButton: "Reiniciar",
    openConsole: "Abrir consola",
    moreActions: "Más acciones",
    editButton: "Editar",
    saveButton: "Guardar",
    ariaNodePowerToggle: "Alternar energía del nodo {{nodeId}}",
    node: "Nodo {{nodeId}}",
    module: "Módulo {{moduleId}}",
    nodeName: "Nombre del nodo",
    moduleName: "Nombre del módulo",
    consoleSpeed: "Velocidad de la consola",
    baudValue: "{{baud}} baudios",
    baudDefault: "predeterminada",
    consoleSpeedHint:
      "La velocidad del puerto serie de este nodo. Debe coincidir con la que usa el sistema del módulo.",
    powerManagement: "Gestión de energía",
    nodeOn: "El nodo {{nodeId}} se encendió.",
    nodeOff: "El nodo {{nodeId}} se apagó.",
    nodeRestarted: "El nodo {{nodeId}} se reinició.",
    pmError: "Error al cambiar el estado del nodo.",
    powerFailed: "No se cambió la alimentación del nodo",
    saveFailed: "No se guardaron los datos de los nodos",
    persistSuccess: "Información de nodos guardada.",
    powerOffConfirmTitle: "¿Apagar Nodo {{nodeId}}?",
    powerOnConfirmTitle: "¿Encender Nodo {{nodeId}}?",
    resetConfirmTitle: "¿Reiniciar Nodo {{nodeId}}?",
    powerOffConfirmDescription:
      "Esto apagará el Nodo {{nodeId}}. Todos los procesos en ejecución serán terminados.",
    powerOnConfirmDescription: "Esto iniciará el Nodo {{nodeId}}.",
    resetConfirmDescription:
      "Esto reiniciará forzosamente el Nodo {{nodeId}}. Cualquier dato no guardado se perderá.",
    dontAskAgain: "No volver a preguntar para operaciones de energía de nodos",
    powerOnFor: "encendido hace {{duration}}",
    powerOff: "apagado",
    powerOnUnreadable: "hora de encendido no legible",
    linkUp: "enlace activo",
    linkDown: "enlace caído",
    linkAbsent: "puerto del conmutador no detectado",
    usbBootArmed: "preparado para arranque USB — no arrancará desde la eMMC",
    usbBootArmedNote:
      "El pin de arranque USB de este módulo está activado, por lo que seguirá en silencio en su próximo reinicio; cambia su ruta USB a Dispositivo para desactivarlo.",
    powerOnTimeNote:
      "La hora de encendido es una marca que el BMC escribe al encender un nodo, no una comprobación del módulo en marcha, y se mide contra el reloj de este navegador.",
  },
  connection: {
    rebooting:
      "La placa se está reiniciando. Suele tardar unos {{expected}} segundos; {{elapsed}} hasta ahora. La página volverá sola.",
    rebootingOverdue:
      "La placa sigue reiniciándose tras {{elapsed}} segundos, más de lo habitual. Se sigue esperando; la página volverá sola cuando responda.",
    lost: "La placa dejó de responder hace {{elapsed}} segundos, y nada aquí se lo pidió. La página sigue intentándolo y volverá sola.",
    cameBack: "La placa volvió en {{seconds}} segundos.",
  },
  rebootNodes: {
    modalKeep:
      "El BMC se reinicia. Los nodos siguen funcionando, pero se quedan sin red durante aproximadamente medio minuto. Esta página, la API y las consolas desaparecen durante el mismo tiempo.",
    modal24:
      "El BMC se reinicia. Los nodos se quedan sin red durante aproximadamente medio minuto, y esta página, la API y las consolas desaparecen durante el mismo tiempo. Con el firmware v2.65.0 o posterior, los nodos normalmente siguen con alimentación, pero en una Turing Pi 2 v2.4 no es seguro. Apáguelos antes si un corte de corriente pudiera causar daños.",
    modalUnknown:
      "El BMC se reinicia. Los nodos se quedan sin red durante aproximadamente medio minuto, y esta página, la API y las consolas desaparecen durante el mismo tiempo. En una Turing Pi 2 v2.5 los nodos siguen con alimentación. En una v2.4 no es seguro, así que apáguelos antes si un corte de corriente pudiera causar daños.",
    noteKeep:
      "Durante un reinicio del BMC los nodos siguen funcionando, pero se quedan sin red durante aproximadamente medio minuto.",
    note24:
      "Un reinicio del BMC deja los nodos sin red durante aproximadamente medio minuto. Con el firmware v2.65.0 o posterior normalmente siguen con alimentación, pero en una Turing Pi 2 v2.4 no es seguro; apáguelos antes si un corte de corriente pudiera causar daños.",
    noteUnknown:
      "Un reinicio del BMC deja los nodos sin red durante aproximadamente medio minuto. En una Turing Pi 2 v2.5 siguen con alimentación; en una v2.4 no es seguro, así que apáguelos antes si un corte de corriente pudiera causar daños.",
    upgradeKeep:
      "El BMC se reinicia y arranca la imagen preparada. Los nodos siguen funcionando, pero se quedan sin red durante aproximadamente medio minuto. Si la nueva imagen no arranca correctamente, la placa vuelve a la actual.",
    upgrade24:
      "El BMC se reinicia y arranca la imagen preparada. Los nodos se quedan sin red durante aproximadamente medio minuto. Con el firmware v2.65.0 o posterior normalmente siguen con alimentación, pero en una Turing Pi 2 v2.4 no es seguro. Apáguelos antes si un corte de corriente pudiera causar daños. Si la nueva imagen no arranca correctamente, la placa vuelve a la actual.",
    upgradeUnknown:
      "El BMC se reinicia y arranca la imagen preparada. Los nodos se quedan sin red durante aproximadamente medio minuto. En una Turing Pi 2 v2.5 siguen con alimentación. En una v2.4 no es seguro, así que apáguelos antes si un corte de corriente pudiera causar daños. Si la nueva imagen no arranca correctamente, la placa vuelve a la actual.",
  },
  storage: {
    unmounted:
      "No se pudo montar el almacenamiento de ajustes. La placa funciona con los valores de fábrica y nada de lo que cambie —contraseña incluida— sobrevive a un reinicio.",
    keyhold:
      "Se solicitó el modo seguro al encender (KEY1). Los ajustes guardados no se cargan; reinicie sin mantener pulsado KEY1 para usarlos.",
    details: "Detalles",
    knownFaults: "Fallos conocidos y su significado",
    rebootFirst:
      "Un reinicio simple puede bastar si el fallo fue temporal; pruébelo primero. Si el aviso vuelve, repare el almacenamiento.",
    repairButton: "Reparar el almacenamiento de ajustes",
    rebooting: "Reiniciando…",
    repairTitle: "¿Borrar los ajustes guardados y reparar el almacenamiento?",
    repairRemoves:
      "Esto elimina el volumen de ajustes que no se pudo montar y reinicia el BMC. La placa vuelve con los ajustes de fábrica (contraseña turing).",
    repairErases:
      "Los ajustes guardados en ese volumen —configuración de red, certificados, nombres de nodos y datos de aplicaciones— se borran de forma permanente y no se pueden recuperar. Ahora no se cargan, pero siguen ahí hasta que haga esto.",
    repairTryReboot:
      "Puede que el montaje fallara solo esta vez, así que pruebe primero un reinicio simple. Repare solo si el aviso vuelve.",
    repairStarted:
      "Se está eliminando el volumen de ajustes y la placa se está reiniciando.",
    repairFailed: "No se pudo reparar el almacenamiento de ajustes",
  },
  addressCard: {
    title: "Dirección IP",
    mode: "Modo de dirección",
    static: "Estática",
    addressLabel: "Dirección / prefijo",
    gatewayLabel: "Puerta de enlace",
    dnsLabel: "Resolutores, separados por comas",
    searchLabel: "Dominio de búsqueda",
    incomplete: "Escriba la dirección con su prefijo, como 192.168.1.20/24.",
    cannotCheck: "No se pudo consultar a la placa sobre esta dirección.",
    apply: "Aplicar",
    tryIt: "Probar",
    windowLabel: "Confirmar en",
    discard: "descartar cambios",
    tryItNote:
      "Probar pone la dirección en la placa y la retira por sí sola salvo que confirme — desde esta página, recargada en la nueva dirección.",
    applyWarning:
      "Esto cambia la dirección por la que está llegando a la placa. Esta página dejará de responder aquí. Ábrala en la nueva dirección y confirme en {{seconds}} segundos, o la placa restaurará la dirección anterior por sí sola.",
    applied: "Aplicada, todavía sin conservar",
    appliedNote:
      "Abra esta página en la nueva dirección y confirme antes de que acabe el plazo, o volverá atrás.",
    applyFailed: "La dirección no se aplicó",
    pendingTitle: "{{address}} espera confirmación",
    pendingNoClock: "El plazo está corriendo.",
    countdown: "Quedan {{seconds}} segundos para confirmar.",
    tryingNow: "Lo está probando. Nada se conserva hasta que confirme.",
    confirm: "Conservar",
    confirmed: "Conservada. Un reinicio vuelve ahora a esto.",
    confirmFailed: "La dirección no se conservó",
    revertNow: "Restaurar la anterior ahora",
    confirmFromThere:
      "Una confirmación solo cuenta si llega a la nueva dirección — esta página, abierta allí. Desde un shell en la placa no prueba nada y se rechaza.",
    wasReverted: "El cambio de las {{at}} se deshizo porque no se confirmó.",
    applyFailedRevert:
      "El cambio de las {{at}} no pudo aplicarse y la dirección anterior se restauró de inmediato.",
    fileUnreadable:
      "El archivo interfaces de la placa no pudo leerse. Un cambio confirmado reemplaza el archivo completo y guarda una copia como /etc/network/interfaces.hand-written.<hora>.",
    fileHandEdited:
      "El archivo interfaces de la placa se escribió a mano. Un cambio confirmado reemplaza el archivo completo y guarda una copia como /etc/network/interfaces.hand-written.<hora>.",
    fileKept: "El archivo anterior se guardó como {{path}}.",
    replaceTitle: "¿Reemplazar el archivo interfaces?",
    replaceWarning:
      "El archivo interfaces de la placa se escribió a mano. Un cambio confirmado reemplaza el archivo completo; se guarda una copia como /etc/network/interfaces.hand-written.<hora>.",
    revertFailed: "No se restauró la dirección anterior",
    noBridgeTitle: "Esta placa no tiene el puente {{name}}",
    noBridgeBody:
      "Esta página solo gestiona el puente {{name}}, así que aquí es de solo lectura. Abajo se listan las interfaces de la placa. Cámbielas por SSH o restaure la disposición predeterminada con {{name}}.",
    defaultRoute: "ruta predeterminada",
    noAddress: "sin dirección",
  },
  metrics: {
    portSettings: "Puertos / VLAN",
    linkSpeedFor: "Velocidad del enlace de {{port}}",
    autoSpeed: "Automática",
    traffic: "Tráfico",
    errors: "Errores y pérdidas",
    macs: "Tabla MAC",
    vlans: "VLAN",
    ingress: "Entrada",
    egress: "Salida",
    packets: "Paquetes",
    bytes: "Volumen de datos",
    rxErrors: "Errores RX",
    txErrors: "Errores TX",
    crc: "Errores CRC",
    rxDrops: "Pérdidas RX",
    txDrops: "Pérdidas TX",
    collisions: "Colisiones",
    changes: "Cambios de enlace",
    port: "Puerto",
    all: "Todos los puertos",
    search: "Buscar dirección MAC",
    empty: "No hay entradas coincidentes",
    loading: "Cargando métricas …",
    unavailable: "Métricas no disponibles. Inténtalo de nuevo.",
    idle: "Sin enlace",
    rate: "Mbit/s",
    flowScale:
      "El ancho de línea indica la descarga y subida por puerto. El switch suma el tráfico entrante de todos los puertos, incluidas las transferencias entre nodos.",
    flow: "Flujo de datos",
    perspective:
      "RX = descarga, TX = subida. Perspectiva del nodo para los nodos y del switch para los puertos GE.",
    counters:
      "Desde el switch · Contadores totales por puerto. Los errores CRC están incluidos en los errores RX. Las pérdidas se cuentan por separado. Si tu propio switch envía paquetes LLDP, las pérdidas RX de GE0 y GE1 suben en uno cada 30 segundos aproximadamente. No es un problema.",
    learned:
      "Direcciones unicast aprendidas. Las entradas pueden desaparecer tras un periodo de inactividad.",
    bond: "Uplink",
    independent: "Puertos independientes",
    backup: "Active Backup",
    activePort: "Puerto activo",
    refresh: "Actualizar",
    totals: "Totales",
    latest: "Última medición",
    link: "Enlace",
    filter: "Filtrar por puerto",
    history: "Historial",
    noData: "Sin datos",
    node: "Nodo",
    qos: "QoS y límites",
    intoSwitch: "Hacia el switch (Mbit/s)",
    outOfSwitch: "Desde el switch (Mbit/s)",
    qosDirections:
      "Hacia el switch va lo que envía un nodo y lo que llega de tu red por GE0 y GE1. Desde el switch es el sentido contrario.",
    trialElsewhere: "Un cambio en «{{tab}}» espera confirmación.",
    showTrial: "Mostrar",
    refreshFailed:
      "No se pudo actualizar. Se muestran los últimos valores disponibles.",
    macsTruncated:
      "La tabla y la búsqueda se limitan a las primeras 512 direcciones aprendidas.",
    qosChanged:
      "La configuración de QoS cambió durante la edición. Comprueba los límites actuales antes de aplicar los cambios.",
    qosDiscard: "Descartar el borrador y cargar los límites actuales",
    qosExpired:
      "La prueba de QoS caducó o fue reemplazada. Comprueba los límites actuales.",
    qosConflict:
      "Hay otro cambio de red pendiente o la prueba cambió. Comprueba el estado y vuelve a intentarlo.",
    priority: "Prioridad",
    qosUnsupported: "Esta firmware aún no admite límites QoS.",
    qosUnavailable: "QoS no disponible.",
    qosPending: "Prueba QoS pendiente ({{seconds}}s).",
    unlimited: "Sin límite",
    qosHint: "7 es la prioridad máxima.",
    qosPauseWarning:
      "Si un nodo sigue enviando por encima del límite, las tramas de pausa del switch pueden bloquear el enlace. Esto afecta sobre todo al tráfico UDP sostenido. TCP suele ajustar su velocidad de envío. Si el enlace se vuelve inestable, quite el límite o desactive las tramas de pausa en el nodo afectado con este comando.",
    qosLowUplinkWarning:
      "Un límite inferior a 10 Mbit/s en GE0 o GE1 puede impedir el acceso remoto al BMC. Cero significa sin límite.",
    qosLowUplinkAccept:
      "Entiendo el riesgo y quiero probar este límite bajo del enlace.",
  },
  switchConfig: {
    badgeFilteringOn: "Filtrado VLAN activado",
    badgeFilteringOff: "Filtrado VLAN desactivado",
    badgeStpOn: "STP activado",
    badgeStpOff: "STP desactivado",
    badgeLagOn: "LACP activado",
    oneNetwork:
      "Todos los puertos comparten una red. Las columnas VLAN se aplican al activar el filtrado.",
    port: "Puerto",
    link: "Enlace",
    traffic: "Tráfico",
    untaggedOn: "VLAN sin etiqueta en {{port}}",
    taggedOn: "VLAN etiquetadas en {{port}}",
    none: "ninguna",
    bmcUntaggedOnly:
      "Esta placa solo lee tramas sin etiqueta, así que una etiqueta aquí sería tráfico que no puede ver.",
    startFrom: "Partir de",
    filtering:
      "Mirar las VLAN (desactivado significa una sola red plana, diga lo que diga la tabla)",
    spanningTree:
      "Spanning tree, para que dos enlaces ascendentes a la misma red no formen un bucle",
    names: "Nombres para estas VLAN",
    unnamed: "sin nombre",
    notNumbers: "Algo en la tabla no es un número de VLAN.",
    cannotCheck:
      "Esta placa no puede comprobar una configuración antes de aplicarla.",
    windowLabel: "Confirmar en",
    confirmFromHere:
      "Confirma desde el navegador o la máquina con la que llegas a esta placa: esa es la prueba. Una confirmación enviada desde un shell en la propia placa no prueba nada, y la placa la rechaza.",
    untagged: "Sin etiqueta",
    tagged: "Con etiqueta",
    thisBoard: "esta placa",
    lacpUplink: "Uplink LACP",
    bondSlave: "esclavo del bond",
    backupHint:
      "Al arrancar se prefiere ge0. El switch reenvía por un solo puerto. Tras la conmutación, ge1 sigue activo hasta que falle su enlace.",
    bondSlaveHint:
      "Asigne las VLAN del enlace a bond0. Sus miembros ge0 y ge1 no tienen VLAN propias.",
    lacpShort: "Uplink LACP (bond0)",
    lacp: "Agrupa ge0 y ge1 en un enlace 802.3ad. El switch del otro extremo necesita LACP en ambos puertos. Desactivado: dos uplinks independientes.",
    handWritten:
      "El archivo de red de la placa (/etc/network/interfaces) se escribió a mano, y {{mode}} necesita bond0 declarado en él para que un reinicio pueda levantar el bond. Un cambio {{mode}} confirmado reemplaza el archivo completo y guarda una copia como /etc/network/interfaces.hand-written.<hora>. O deje {{mode}} desactivado y conserve su archivo.",
    replaceHandWritten: "Reemplazar mi archivo de red escrito a mano",
    bondExists:
      "bond0 ya existe en esta placa y la placa no lo creó (un archivo de red escrito a mano o una ejecución anterior). Crearlo de nuevo fallaría, así que no se cambió nada. Elimine bond0, o siga gestionándolo a mano y use uplinks independientes.",
    spanningTreeLag:
      "Spanning Tree está desactivado porque bond0 es un único enlace lógico.",
    apply: "Aplicar",
    applyWarning:
      "Esto cambia el conmutador por el que está conectado. El cambio se aplica pero NO se conserva: si esta página no alcanza la placa en unos {{seconds}} segundos, la placa restaura por sí misma la configuración anterior. Si ocurre, no se ha roto nada — recargue e inténtelo otra vez.",
    applied: "Aplicado, y aún no conservado.",
    appliedNote: "Confírmelo antes de que acabe la ventana, o volverá atrás.",
    applyFailed: "La configuración no se aplicó",
    pendingTitle: "Un cambio espera confirmación",
    waitingForUplink:
      "La cuenta atrás no ha empezado: el enlace aún no reenvía. El spanning tree retiene un puerto durante su propio retardo antes de pasar tráfico.",
    countdown: "Quedan {{seconds}} segundos para confirmar.",
    confirm: "Conservarlo",
    confirmed: "Conservado. Un reinicio ahora vuelve a esto.",
    confirmFailed: "El cambio no se conservó",
    revertNow: "Restaurar lo anterior ahora",
    revertFailed: "No se restauró la configuración anterior",
    wasReverted:
      "Su cambio de las {{at}} se restauró porque no se confirmó a tiempo.",
    oneAtATime:
      "Confirme o revierta el cambio pendiente antes de aplicar otro.",
    edit: "Editar",
    filteringShort: "Filtrado de VLAN",
    filteringOnNote: "Cada puerto solo alcanza las VLAN que tiene asignadas.",
    presetPlaceholder: "Empezar desde un preajuste…",
  },
  console: {
    inputTerm: "Escribir aquí",
    header: "Consola serie",
    nodeSelect: "Nodo",
    readerTask: "Tarea de lectura",
    readerRunning: "en ejecución",
    readerInitialized: "sin iniciar",
    readerStopped: "detenida",
    readerUnknown: "no informado",
    readerUnavailable:
      "Este demonio BMC no informa del estado de la lectura serie.",
    readerNote:
      "Este es el estado de la tarea de lectura UART del propio demonio, no el del módulo. Un módulo apagado, o arrancado y en silencio, tiene la tarea de lectura en el mismo estado que uno que está arrancando.",
    stateConnecting: "conectando",
    stateOpen: "conectado",
    stateClosed: "cerrado",
    stateFailed: "sin conexión",
    negotiated: "como {{protocol}}",
    closeCode: "código de cierre {{code}}",
    closeCodeReason: "código de cierre {{code}}: {{reason}}",
    reconnectButton: "Reconectar",
    clearButton: "Limpiar",
    redrawButton: "Redibujar",
    noSession:
      "No hay ningún token de sesión con el que autenticar la consola. Cierre la sesión y vuelva a iniciarla.",
    failed: {
      certificate:
        "Su navegador no confía en el certificado de esta placa. El resto de la página funciona porque aceptó la advertencia, y esa aceptación no se extiende a un WebSocket \u2014 que es lo que es la consola. Dos soluciones: confiar en la autoridad de certificación de la placa en su navegador, o acceder a la placa a través de la flota, donde TLS termina en un certificado en el que su navegador ya confía.",
      session:
        "La placa rechazó esta sesión. Vuelva a iniciar sesión; la consola fue rechazada por el mismo motivo que todo lo demás en esta página.",
      daemon:
        "El daemon de esta placa es demasiado antiguo para servir la consola. Actualice el firmware y funcionará; su certificado y su sesión no tienen nada de malo.",
      unreachable:
        "La placa no respondió en absoluto, así que la consola no es el problema. Puede estar reiniciándose o fuera de la red.",
    },
    failedHint:
      "Un navegador no dice por qué falló un handshake de WebSocket; todas las causas llegan aquí como un cierre sin motivo. Si el resto de esta página funciona, lo habitual es el certificado de la placa: un navegador no abre un WebSocket hacia un certificado en el que no confía, y aceptar la advertencia de la página NO se extiende a esta conexión. Confíe en la autoridad de la placa, o acceda a través de la flota, donde TLS termina en un certificado que su navegador ya acepta. Las otras dos causas son un token de sesión rechazado y un daemon demasiado antiguo.",
    inputNote:
      "Las teclas llegan al módulo tal como se escriben, incluidos Ctrl-C, Tab y las flechas. El escritor HTTP de abajo siempre añade un fin de línea, así que no puede enviarlas: úsalo desde scripts, no en un prompt de arranque.",
    ariaTerminal: "Consola serie del nodo {{nodeId}}",
    restTitle: "La alternativa orientada a líneas",
    restIntro: "La misma UART es accesible por HTTP simple, sin WebSocket:",
    restRead: "devuelve el búfer completo de 16 KiB del nodo.",
    restWrite: "escribe una línea.",
    localIntro:
      "En el propio BMC, /dev/ttyNodeN es la consola compartida del nodo, donde N es el número del nodo (1 a 4). Muestra exactamente lo que muestra esta página, y una herramienta local puede escribir en ella:",
    localSpeed:
      "La velocidad se define en los ajustes del nodo (Control de energía, Editar), no con la herramienta.",
    wrongSpeed:
      "Parece la velocidad de consola equivocada. RK1 usa 1500000; CM4 y la mayoría de los demás, 115200.",
    wrongSpeedNow: "Este nodo está configurado a {{baud}} baudios.",
    wrongSpeedHow:
      "Defina la velocidad de la consola del nodo {{nodeId}} en Control de energía, Editar.",
    wrongSpeedAction: "Abrir Control de energía",
    speedChange: "cambiar",
  },
  usb: {
    header: "Ruta USB",
    modeSelect: "Modo USB",
    nodeSelect: "Nodo conectado",
    submitButton: "Cambiar",
    changeSuccessTitle: "Modo USB cambiado",
    changeSuccessMessage: "Modo USB cambiado con éxito.",
    changeFailedTitle: "Error al cambiar el modo USB",
    mode: {
      definitionsTitle: "Definiciones de modo USB",
      usageWord: "Uso",
      hostDefinition: "Enciende la alimentación del puerto USB_OTG.",
      hostUsage:
        "Usa cuando quieras conectar dispositivos USB (como teclado, mouse, unidad USB, etc.) a través del puerto USB_OTG a los módulos compatibles.",
      device: "Dispositivo",
      deviceDefinition:
        "El modo predeterminado. Apaga la alimentación de USB_OTG.",
      deviceUsage: "Usa en cualquier otro caso.",
      flashDefinition:
        "Convierte el módulo en modo de flasheo y establece el USB_OTG en modo dispositivo.",
      flashUsage: "Usa para flashear el módulo usando el puerto USB_OTG.",
      usbNode1: "Modo de compatibilidad USB-A del Nodo 1",
      usbNode1Definition:
        "Al seleccionar esta opción, la interfaz USB principal del Nodo 1 se enruta al puerto USB-A. Algunos módulos como Raspberry Pi CM4 no tienen una interfaz secundaria y, por lo tanto, no funcionarán.",
      usbNode1Usage:
        "Use esta opción si los dispositivos USB no se detectan al conectarlos.",
    },
  },
  firmwareUpgrade: {
    showFewer: "mostrar menos",
    releaseNotes: "Notas",
    parkButton: "Subir a la tarjeta SD",
    parkModalTitle: "¿Subir esta imagen a la tarjeta?",
    parkModalDescription:
      "La imagen se escribe en la tarjeta SD y nada más: sin reinicio y sin preparar nada. Aparecerá en la lista de arriba y podrá instalarse como cualquier otra versión.",
    statusUpdateInstall: "Instalar {{version}}",
    checkingStale:
      "Aún se está comprobando: puede que la lista esté desactualizada. Vuelva a cargar más tarde.",
    confirmFrom: "Se instala desde {{source}} ({{repo}}).",
    statusUpdateNoSource:
      "Ninguna fuente configurada es {{repo}}, así que no se puede instalar desde aquí.",
    confirmNotListed:
      "La lista de abajo todavía no tiene esta versión. La placa la descargará directamente de {{source}}.",
    directButton: "Subir e instalar",
    directModalTitle: "¿Instalar esta imagen?",
    directModalDescription:
      "La imagen se escribe en la ranura libre y queda preparada para el próximo arranque. Nada cambia hasta que reinicie. Si ya hay una actualización preparada, la placa la rechaza.",
    directNoCard:
      "Esta placa no tiene una tarjeta SD utilizable, así que la imagen no puede guardarse para más tarde. Se instala de inmediato: se escribe en la ranura libre y queda preparada para el próximo arranque. Nada cambia hasta que reinicie.",
    installDirectly: "Instalar directamente",
    dismiss: "Descartar",
    successStaged: "Imagen preparada para el próximo arranque",
    successStagedMessage:
      "Nada cambia hasta que reinicie; el botón de reinicio está en el panel de arriba.",
    rebootToApply: "Reiniciar para aplicar",
    firmwareSlots: "Ranuras de firmware",
    promotionPassed: "Superado",
    promotionRolledBack: "Revertido",
    promotionUnknown: "Registrado",
    statusCurrent: "Actualizado",
    statusUpdate: "Actualización disponible · {{version}}",
    uploadButton: "Subir .tpu",
    sourcesButton: "Fuentes",
    colVersion: "Versión",
    colSource: "Fuente",
    colChecksum: "Suma de verificación",
    showAllVersions: "Mostrar las {{count}} versiones",
    slotNothingStaged: "nada preparado",
    slotRunning: "En ejecución",
    slotRollback: "Reversión",
    slotVersionUnreadable: "versión no legible",
    slotMissing: "no informado",
    slotNextboot: "Próximo arranque",
    slotStagedUnknown: "no se pudo leer",
    slotStagedTitle: "Hay una actualización preparada",
    slotStagedDescription:
      "El próximo reinicio arrancará la otra ranura. Hasta entonces la placa sigue ejecutando el firmware que aparece abajo.",
    slotStagedDescriptionNamed:
      "El próximo reinicio iniciará {{version}}. Hasta entonces, la placa sigue ejecutando el firmware indicado abajo.",
    slotStagedUnnamed: "registrada sin nombre",
    checking: "consultando las fuentes ahora",
    keepPageOpen:
      "Mantenga esta página abierta hasta que indique que está preparada. Recargar o cerrar la pestaña termina la solicitud que trae la respuesta.",
    uploadCanClose:
      "Puede cerrar esta ventana; el progreso sigue visible en la página. Mantenga la página abierta hasta que termine la subida.",
    installConfirm: "Instalar",
    installDismiss: "No instalar",
    updateStable: "Canal estable",
    updateEdge: "Canal edge",
    updateUnavailable:
      "no se pudo comprobar — puede que la placa no tenga ruta a GitHub",
    slotPromotion: "Última promoción",
    slotsUnavailable: "Este demonio BMC no informa de las ranuras de firmware.",
    slotsAbsent:
      "Esta placa no informa de un esquema de firmware A/B, así que no hay una segunda ranura ni nada a lo que revertir.",
    slotRollbackNote:
      "El volumen de reversión no está montado, por lo que su versión no puede leerse desde un sistema en ejecución. El volumen y su tamaño son todo lo que la placa informa sobre él.",
    slotPromotionNote:
      "La promoción es el veredicto de la propia comprobación de arranque de la placa la última vez que arrancó. Una placa que no superó sus comprobaciones y volvió al firmware anterior lo dice aquí y en ningún otro sitio.",
    fileInput: "Archivo .tpu o .tpu.xz",
    checksumPending: "Calculando SHA-256…",
    checksumFailed:
      "No se pudo calcular SHA-256. Introduce la suma esperada o deja el campo vacío para continuar sin ella.",
    shaInput: "SHA-256 (opcional)",
    checksumInvalid:
      "Introduce una suma SHA-256 de 64 caracteres hexadecimales.",
    checksumMismatch:
      "La suma SHA-256 introducida no coincide con el archivo seleccionado.",
    ariaProgress: "Progreso de actualización de firmware",
    uploading: "Subiendo firmware BMC...",
    writing: "Escribiendo firmware en BMC...",
    success: "Imagen guardada en la tarjeta SD",
    successMessage:
      "Ahora aparece bajo Tarjeta SD en la lista de versiones, donde puede instalarla.",
    uploadFailed: "Error al subir el firmware BMC",
    writtenData: "{{written}} escritos",
    error: "Ha ocurrido un error",
  },
  flashNode: {
    header: "Instalar SO en un nodo",
    nodeSelect: "Nodo",
    fileInput: "Archivo (remoto o local)",
    shaInput: "SHA-256 (opcional)",
    skipCrc: "Omitir CRC",
    submitButton: "Instalar SO",
    ariaProgress: "Progreso de instalación",
    flashModalTitle: "Instalar imagen de SO",
    flashModalDescription:
      "Estás a punto de sobrescribir una nueva imagen en el nodo seleccionado.",
    uploading: "Subiendo imagen al nodo {{nodeId}}...",
    flashing: "Flasheando imagen al nodo {{nodeId}}...",
    flashingCrc: "Verificando CRC y flasheando imagen al nodo {{nodeId}}...",
    transferRefused: "La imagen no se transfirió",
    transferFailed: "Error al transferir la imagen al nodo {{nodeId}}",
    success: "Flasheo exitoso",
    successMessage: "Imagen flasheada con éxito al nodo",
  },
  about: {
    boardModel: "Modelo de placa",
    boardSerial: "Número de serie de la placa",
    hostname: "Nombre de host",
    firmwareVersion: "Versión del firmware",
    daemonVersion: "Versión del daemon",
    unavailable: "versión no disponible",
    buildTime: "Fecha de compilación",
    buildVersion: "Versión de compilación",
    buildrootRelease: "Versión de Buildroot",
    kernel: "Núcleo de Linux",
    apiVersion: "Versión de API",
    ariaCopy: "Copiar {{value}}",
    copied: "Copiado",
  },
  certificate: {
    ownCaNote:
      "Un navegador que confía en su propia autoridad de certificación no necesita ninguna excepción, y la consola serie funciona.",
    ownCaGuide: "Cómo hacerlo",
    sourceAcme:
      "La placa obtuvo este certificado de su autoridad de certificación (CA) y lo renueva sola.",
    sourceAcmeOff:
      "Este certificado vino de su CA. Los certificados automáticos están apagados, así que nadie lo renueva. Enciéndalos de nuevo o quítelo.",
    sourceReplaced:
      "Los certificados automáticos sustituirán este certificado subido por uno de su CA.",
    sourceWaiting:
      "La placa usa su propio certificado hasta que su CA envíe uno.",
    locked:
      "Los certificados automáticos están encendidos, así que aquí no puede subir ni quitar un certificado. Apáguelos primero.",
  },
  acme: {
    title: "Certificados automáticos (ACME)",
    intro:
      "La placa puede obtener su certificado de su propia autoridad de certificación (CA) y renovarlo sola.",
    port80: "La CA tiene que llegar a esta placa por el puerto 80.",
    on: "Encendido",
    setUp: "Encender certificados automáticos (ACME)",
    directory: "Dirección de la CA",
    names: "Nombres",
    hostName: "El nombre de host de la placa",
    lastSuccess: "Último éxito",
    lastAttempt: "Último intento",
    nextAttempt: "Próximo intento",
    never: "Ninguno",
    asking: "Preguntando a la CA ahora…",
    unplanned: "Todavía sin hora prevista",
    afterClock: "Cuando el reloj esté en hora",
    clock:
      "Esperando al reloj. La placa pregunta a la CA solo cuando su reloj está en hora.",
    lastError: "Último error",
    readFailed:
      "La placa no dio el estado. Si el certificado acaba de cambiar, recargue esta página.",
    turnOn: "Encender",
    change: "Cambiar ajustes",
    renew: "Renovar ahora",
    turnOff: "Apagar",
    turnOffTitle: "¿Apagar los certificados automáticos?",
    turnOffConfirm:
      "El certificado actual sigue en uso, pero la placa ya no lo renueva. La placa olvida su cuenta en la CA y la clave EAB.",
    onTitle: "Encender los certificados automáticos",
    editTitle: "Ajustes de los certificados automáticos",
    urlField: "Dirección del directorio de la CA",
    urlHint:
      "La placa pide un certificado para la clave que ya usa. La clave que la propia placa genera es ECDSA P-384: una CA que solo admite RSA la rechaza.",
    caField: "Certificado raíz de la CA (texto PEM)",
    caFile: "Elegir un archivo",
    fileFailed: "No se pudo leer el archivo.",
    namesField: "Nombres para el certificado",
    namesHint:
      "Nombres DNS o direcciones IP, uno por línea. Déjelo vacío para usar el nombre de host de la placa.",
    eabLegend: "External Account Binding (EAB), solo si su CA lo pide",
    eabKeep: "Conservar la clave guardada (ID de clave {{id}})",
    eabReplace: "Introducir una clave nueva",
    eabRemove: "Quitar la clave guardada",
    keyId: "ID de clave",
    hmacKey: "Clave HMAC",
    hmacHint: "La placa no vuelve a mostrar esta clave después de guardarla.",
    replace: "Sí, sustituir el certificado que se subió a esta placa.",
    browserNote:
      "Un navegador que no confía en su CA muestra un aviso después del cambio. Añada antes el certificado raíz de la CA al navegador.",
    save: "Guardar cambios",
    problems: {
      url: "Escriba la dirección del directorio de su CA.",
      ca: "Añada el certificado raíz de su CA.",
      privateKey:
        "Eso era una clave privada. No se envió y se vació el campo. Añada solo el certificado.",
      eabHalf: "Escriba el ID de clave y la clave HMAC.",
      eabMoved:
        "La clave guardada es de la dirección anterior de la CA. Introduzca una nueva o quítela.",
      replace: "Marque la casilla para sustituir el certificado subido.",
    },
    turnedOn: "Los certificados automáticos están encendidos.",
    saved: "Ajustes guardados.",
    saveFailed: "No se guardaron los ajustes",
    renewFailed: "No se inició la renovación",
    offFailed: "No se apagaron los certificados automáticos",
  },
  otlp: {
    title: "Exportación de registros (OpenTelemetry)",
    intro:
      "Envíe los registros de la placa a su servidor de registros por OTLP/HTTP.",
    on: "Encendido",
    off: "Apagado",
    setUp: "Configurar la exportación",
    change: "Cambiar ajustes",
    enable: "Enviar los registros",
    endpoint: "Dirección (URL completa)",
    exampleCollector: "OpenTelemetry Collector:",
    exampleVictoria: "VictoriaLogs:",
    secretsNote:
      "Ponga los secretos en una cabecera, no en la dirección: la placa muestra la dirección y la guarda en la copia de seguridad de los ajustes.",
    caField: "Certificado de la CA (texto PEM)",
    caHint: "Opcional. Déjelo vacío para usar la lista de CA de la placa.",
    caStored: "Hay un certificado guardado.",
    caRemove: "Quitar el certificado",
    caKeep: "Conservar el certificado guardado",
    caFile: "Elegir un archivo",
    fileFailed: "No se pudo leer el archivo.",
    headers: "Cabeceras",
    headersStored: "Guardadas: {{names}}",
    headersKeep: "Conservar las cabeceras guardadas",
    headersReplace: "Sustituirlas todas",
    headersRemove: "Quitarlas",
    headerName: "Nombre",
    headerValue: "Valor (secreto)",
    headerAdd: "Añadir cabecera",
    headerDrop: "Quitar la cabecera {{number}}",
    headerHint: "La placa no vuelve a mostrar un valor después de guardarlo.",
    headersDropped:
      "Cambió el servidor o la CA, así que la placa quitará las cabeceras guardadas. Escríbalas de nuevo.",
    plainText:
      "Con http://, cualquiera en el camino por la red puede leer las cabeceras. Use https:// si puede.",
    kernel: "Enviar también los mensajes del kernel",
    test: "Enviar una línea de prueba",
    testing: "Enviando una línea de prueba…",
    testOk: "El servidor aceptó la línea de prueba.",
    testBad: "No se aceptó la línea de prueba.",
    testStatus: "Estado HTTP: {{status}}",
    testBusy: "La placa no inició la prueba. Puede que ya haya una en marcha.",
    testFailed: "La prueba no se ejecutó",
    waiting: "En espera",
    sent: "Enviados",
    dropped: "Descartados",
    lastSuccess: "Último éxito",
    lastError: "Último error",
    never: "Ninguno",
    readFailed: "La placa no dio el estado.",
    saved: "Ajustes de exportación guardados.",
    saveFailed: "No se guardaron los ajustes",
    changedMeanwhile:
      "Los ajustes cambiaron mientras tanto, así que no se guardó nada. Si carga los nuevos ajustes, se pierde lo que escribió aquí.",
    loadNew: "Cargar los nuevos ajustes",
    saveAnyway: "Guardar de todos modos",
    caOtherHost:
      "El certificado de CA guardado se queda, y la placa no confiará en ningún otro. Si el nuevo servidor no lo usa, elija «Quitar el certificado».",
    problems: {
      url: "Escriba una dirección completa que empiece por http:// o https://.",
      userInfo:
        "Quite el usuario y la contraseña de la dirección. Póngalos en una cabecera.",
      privateKey:
        "Eso era una clave privada. No se envió y se vació el campo. Añada solo el certificado.",
      headerHalf: "Escriba el nombre y el valor de la cabecera.",
      headerName: "Un nombre de cabecera no lleva espacios ni dos puntos.",
      headerTwice: "Cada nombre de cabecera solo puede usarse una vez.",
    },
  },
  sshKeys: {
    title: "Claves SSH",
    intro:
      "Una clave de esta lista inicia sesión como root por SSH, con control total de la placa.",
    tooOld:
      "El firmware de esta placa es demasiado antiguo para gestionar aquí las claves SSH. Actualiza el firmware.",
    noKeys: "No hay claves.",
    noComment: "Sin comentario",
    bits: "{{bits}} bits",
    options: "opciones",
    optionsNote:
      "La línea empieza con opciones, como from= o command=, que pueden limitar esta clave.",
    certAuthority: "cert-authority",
    certAuthorityNote:
      "Esta clave no inicia sesión por sí misma. Cualquier certificado que haya firmado sí puede.",
    unreadable:
      "Líneas del archivo de claves que la placa no puede leer: {{count}} (números de línea: {{numbers}}). Se escribieron a mano y se conservan tal cual.",
    listFailed: "No se pudieron leer las claves",
    add: "Añadir una clave",
    addTitle: "Añadir una clave SSH",
    field: "Clave pública (una línea de un archivo .pub)",
    chooseFile: "Elegir un archivo .pub",
    submit: "Añadir clave",
    emptyInput: "Pega una clave pública o elige un archivo .pub.",
    multiline: "Es más de una línea. Añade las claves de una en una.",
    privateKey:
      "Eso era una clave privada. No se ha enviado y el campo se ha vaciado. Usa el archivo .pub.",
    fileFailed: "No se pudo leer el archivo.",
    added: "Clave añadida.",
    already: "Esa clave ya estaba.",
    addFailed: "Al añadir la clave, la placa informó de un problema",
    remove: "Eliminar",
    removeNamed: "Eliminar la clave {{name}}",
    removeTitle: "¿Eliminar esta clave?",
    lastKey:
      "Es la última clave. Después, iniciar sesión por SSH requerirá la contraseña.",
    lastReadableKey:
      "Es la última clave que la placa puede leer. Salvo que alguna de las líneas ilegibles tenga una clave que funcione, iniciar sesión por SSH requerirá la contraseña.",
    removed: "Clave eliminada.",
    removeFailed: "Al eliminar la clave, la placa informó de un problema",
  },
  ui: {
    aboutThis: "Acerca de {{subject}}",
    readMore: "Más información",
    save: "Guardar",
    cancel: "Cancelar",
    continue: "Continuar",
    reboot: "Reiniciar",
    selectPlaceholder: "Seleccionar...",
    pageNotFound: "Página no encontrada",
    backToHome: "Volver a la página de inicio",
    ariaPasswordVisibility: "Alternar visibilidad de contraseña",
    ariaUploadFile: "Subir archivo",
    durationMinutes: "{{value}} min",
    staleBundle:
      "La interfaz se ha actualizado. Recarga la página para usar la nueva versión.",
    reloadPage: "Recargar",
    requestFailed: "El cambio no se aplicó",
    boardDidNotAnswer: "La placa no respondió",
    changeMayHaveApplied:
      "Es posible que el cambio se haya aplicado o no. Comprueba el estado actual antes de volver a intentarlo.",
  },
  settings: {
    timeOffset: "desfase {{value}} {{unit}}",
  },
  // SSH keys and the password on several boards at once.
  fleetAccess: {
    title: "Claves y contraseña",
    intro:
      "Claves SSH y contraseña en varias placas a la vez. Cada placa responde por sí misma.",
    boards: "Placas",
    boardsHint:
      "Los cambios van a las placas seleccionadas. Si algunas fallan o se omiten, solo esas quedan seleccionadas, para que un segundo intento llegue solo a ellas.",
    selectOne: "Selecciona al menos una placa.",
    notOnSelected: "Ninguna placa seleccionada tiene esta clave.",
    noneAnswered:
      "Ninguna placa respondió. Puede que tu sesión haya terminado: vuelve a cargar esta página.",
    selectAll: "Seleccionar todas",
    selectNone: "No seleccionar ninguna",
    readAgain: "Leer de nuevo",
    running: "Trabajando en las placas…",
    state: {
      loading: "leyendo…",
      ready: "lista",
      factory:
        "aún con la contraseña de fábrica: solo se puede cambiar la contraseña",
      tooOld: "firmware demasiado antiguo para claves SSH",
      noAnswer: "sin respuesta",
      failed: "no se pudo leer:",
      oldOrSignedOut:
        "firmware demasiado antiguo para claves SSH, o tu sesión ha terminado",
      signedOut: "tu sesión ha terminado: vuelve a cargar esta página",
    },
    notCounted: "Las claves de estas placas no están en la lista: {{boards}}.",
    onBoards: "En: {{boards}}",
    missingOn: "Falta en: {{boards}}",
    differs: "Las placas no tienen la misma línea para esta clave.",
    addKey: "Añadir a las placas seleccionadas",
    passwordIntro:
      "Para la cuenta root de cada placa seleccionada. Es la contraseña de la página web y de SSH en cada placa. Tras intentos erróneos, una placa puede rechazarte durante un tiempo.",
    addResults: "Añadir la clave",
    removeResults: "Eliminar la clave {{fingerprint}}",
    passwordResults: "Cambiar la contraseña",
    removeFrom: "Se elimina de: {{boards}}.",
    lastKeyOn:
      "Es la última clave en: {{boards}}. Después, el acceso por SSH allí requerirá la contraseña.",
    lastReadableKeyOn:
      "Es la última clave legible en: {{boards}}. A menos que una línea ilegible contenga allí una clave que funcione, el acceso por SSH requerirá la contraseña.",
    result: {
      waiting: "esperando…",
      added: "hecho: clave añadida",
      removed: "hecho: clave eliminada",
      changed: "hecho: contraseña cambiada",
      already: "la clave ya estaba",
      absent: "la clave no estaba",
      absentAtRead: "la clave no estaba en esta placa cuando se leyó",
      signedOut: "tu sesión ha terminado: vuelve a cargar esta página",
      noAnswer:
        "sin respuesta. PUEDE que el cambio se haya hecho: comprueba la placa antes de volver a intentarlo.",
      skipped: "omitida: {{reason}}",
      refused: "rechazado: {{message}}",
      retryAt: "Vuelve a intentarlo después de las {{time}}.",
    },
    reason: {
      loading: "la placa aún se estaba leyendo",
      noAnswer: "la placa no respondió al leerla",
      factory: "la placa aún tiene la contraseña de fábrica",
      tooOld: "el firmware es demasiado antiguo",
      readFailed: "no se pudo leer la placa",
      oldOrSignedOut:
        "el firmware es demasiado antiguo, o la sesión ha terminado",
      signedOut: "tu sesión ha terminado: vuelve a cargar esta página",
    },
  },
} satisfies OptionalTranslations;

export default translations;
