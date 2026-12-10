---
title: "Enumeración local para escalada de privilegios en Linux y Windows"
date: 2026-11-04
description: "Guía de enumeración local para identificar posibles rutas de escalada de privilegios en Linux y Windows: usuarios, permisos, servicios y credenciales."
categories: [Learning, "Red Team Operations"]
tags: [privilege-escalation, linux, windows, enumeration, red-team, hackthebox, cpts]
toc: true
aliases: ["posts/enumeracion-local-escalada-privilegios"]
---

Una vez que se obtiene una sesión inicial con privilegios limitados sobre un host (a través de una vulnerabilidad web, una mala configuración de servicio o credenciales comprometidas), el siguiente objetivo operativo consiste en elevar privilegios dentro del sistema operativo.

El objetivo puede ser alcanzar `root` en Linux, una cuenta administrativa local o `NT AUTHORITY\SYSTEM` en Windows. Estos contextos permiten acceder a recursos más sensibles del equipo, aunque su alcance real depende de las políticas, las protecciones y el entorno. Ser administrador local no implica, por sí solo, ser administrador de dominio.

En esta guía revisaremos qué información buscar en Linux y Windows, cómo interpretarla y qué herramientas pueden ayudar. Los ejemplos de salida proceden del material de referencia de HTB; los resultados y permisos serán distintos en cada sistema.

> [!warning]
> Realiza estas comprobaciones únicamente en laboratorios o evaluaciones autorizadas. Antes de ejecutar herramientas o modificar archivos, revisa el alcance, las reglas de intervención y los riesgos para la disponibilidad y la privacidad.

Las herramientas automatizadas ayudan a encontrar pistas, pero conviene entender también las comprobaciones manuales. Así podemos interpretar sus resultados y seguir trabajando si no es posible transferir herramientas.

![Diagrama de HTB que organiza la enumeración por capas de sistema operativo, host e infraestructura](../assets/img/posts/enumeracion-local/metodologia-enumeracion-htb.png)
_El módulo Footprinting de HTB organiza la enumeración en capas. Aquí nos centramos en la información que puede obtenerse desde el sistema operativo y el host._


## Antes de enumerar: herramientas y riesgos

En entornos reales y auditorías ofensivas profesionales, ejecutar scripts automatizados como `LinPEAS` o binarios como `winPEAS.exe` y `LaZagne.exe` de forma indiscriminada puede generar alertas o bloqueos en soluciones de Endpoint Detection and Response (EDR) y antivirus.

La mayoría de estas herramientas son ampliamente conocidas por las firmas de los fabricantes de seguridad:

![Resultados de escaneo en VirusTotal para lazagne.exe, detectado como malicioso por la mayoría de motores de seguridad](../assets/img/posts/enumeracion-local/lazagne-virustotal.png)
_La detección estática y heurística de herramientas comunes como LaZagne o winPEAS resalta la necesidad de dominar la enumeración manual nativa (Living off the Land)._

La enumeración manual con utilidades integradas ayuda a comprender los hallazgos y puede ser adecuada cuando no se permite transferir herramientas. No obstante, también puede generar alertas. La automatización debe ajustarse al alcance acordado; no se debe asumir que modificar una herramienta evita su detección.


## Enumeración local en Linux

### 1. Toma de conciencia situacional (Situational Awareness)

El primer paso al recibir una shell consiste en determinar exactamente sobre qué distribución, versión de kernel y arquitectura se está ejecutando la sesión.

#### Información del sistema operativo y versión

Conocer la distribución específica (Debian, Ubuntu, RHEL, CentOS, Arch, SUSE) define las herramientas de gestión de paquetes disponibles y las posibles vulnerabilidades asociadas a la versión del sistema.

```shell
cat /etc/os-release
```

```text
NAME="Ubuntu"
VERSION="20.04.4 LTS (Focal Fossa)"
ID=ubuntu
ID_LIKE=debian
PRETTY_NAME="Ubuntu 20.04.4 LTS"
VERSION_ID="20.04"
VERSION_CODENAME=focal
```

#### Versión del kernel y arquitectura

Un kernel desactualizado o sin parches puede ser vulnerable a fallos como Dirty COW o Dirty Pipe. Otros fallos locales afectan a componentes distintos del kernel, como Baron Samedit en `sudo` o PwnKit en `polkit`. Los exploits de kernel pueden provocar un fallo del sistema; verifica la versión del paquete, los parches retroportados y el impacto antes de plantear cualquier prueba.

```shell
uname -a
```

```text
Linux nixlpe02 5.4.0-122-generic #138-Ubuntu SMP Wed Jun 22 15:00:31 UTC 2022 x86_64 x86_64 GNU/Linux
```

Para detallar la arquitectura del procesador y el entorno virtualizado:

```shell
lscpu
```

#### Variables de entorno y variable `$PATH`

La variable `$PATH` determina dónde busca el sistema operativo los ejecutables cuando se introduce un comando. Si un directorio inseguro o escribible por nuestro usuario aparece al inicio del `$PATH`, se abre la puerta a ataques de **PATH Hijacking**.

```shell
echo $PATH
env
```


### 2. Usuarios, grupos y permisos

#### Contexto del usuario actual

Determinar el UID, GID y los grupos secundarios a los que pertenece la cuenta:

```shell
whoami
id
```

#### Cuentas existentes y Shells válidas

El archivo `/etc/passwd` es legible por todos los usuarios del sistema y permite listar todas las cuentas creadas, sus carpetas personales y sus shells asignadas:

```shell
getent passwd
cat /etc/shells
```

Compara el último campo de cada cuenta con `/etc/shells` para identificar shells de inicio de sesión; estas no garantizan por sí solas que la cuenta pueda autenticarse. `getent` también puede incluir cuentas procedentes de directorios externos.

Ocasionalmente, en sistemas antiguos o dispositivos embebidos mal configurados, los hashes de contraseñas pueden estar escritos directamente en el segundo campo de `/etc/passwd` en lugar de una `x`, lo que permite su extracción directa para ataques de cracking offline.

#### Usuarios conectados y últimos inicios de sesión

Analizar si hay administradores interactuando simultáneamente en el host:

```shell
w
lastlog
```

#### Permisos de Sudo (`sudo -l`)

La comprobación individual más importante en Linux. Si el usuario actual tiene entradas en `/etc/sudoers`, es posible que pueda ejecutar comandos como `root` o como otro usuario privilegiado, con o sin contraseña (`NOPASSWD`).

```shell
sudo -l
```

```text
Matching Defaults entries for sysadm on NIX02:
    env_reset, mail_badpass, secure_path=/usr/local/sbin\:/usr/local/bin\:/usr/sbin\:/usr/bin\:/sbin\:/bin

User sysadm may run the following commands on NIX02:
    (root) NOPASSWD: /usr/sbin/tcpdump
```

Consulta [GTFOBins](https://gtfobins.github.io/) y revisa la entrada correspondiente al modo `sudo`. Que un binario figure allí no garantiza una escalada: importan los argumentos permitidos, el usuario de destino y las restricciones de la regla.

#### Grupos privilegiados clave

Pertenecer a ciertos grupos no estándar puede proporcionar rutas directas de elevación:
- `docker`: el acceso a un daemon Docker que se ejecuta como root puede permitir el control del host mediante un contenedor; comprueba si es rootless y qué restricciones existen.
- `lxd` / `lxc`: el acceso al daemon y la posibilidad de crear contenedores privilegiados pueden exponer el sistema anfitrión; depende de la configuración.
- `disk`: Acceso de lectura/escritura crudo a dispositivos de bloque (e.g. `/dev/sda1`), permitiendo leer datos directamente o volcar particiones.
- `adm`: Acceso de lectura a registros del sistema en `/var/log`.


### 3. Procesos, servicios y conexiones de red

#### Procesos en ejecución

Identificar qué aplicaciones se ejecutan bajo el contexto de `root` o de otros usuarios:

```shell
ps aux | grep root
```

Y verificar qué procesos están interactuando con terminales activas (`TTY`):

```shell
ps au
```

#### Sockets y puertos en escucha

Muchos servicios internos (paneles administrativos, bases de datos, APIs de administración) están configurados para escuchar únicamente en `127.0.0.1` o `::1` y no son visibles desde el escaneo de red externo:

```shell
ss -tuln
# o con netstat si está disponible:
netstat -tuln
```

#### Tareas programadas (Cron Jobs y Systemd Timers)

Las tareas cron que se ejecutan como `root` pueden abusarse si ejecutan scripts con permisos de escritura débiles o si hacen referencia a rutas relativas sin ruta absoluta:

```shell
ls -la /etc/cron*
cat /etc/crontab
crontab -l
systemctl list-timers
```


### 4. Sistema de archivos y permisos especiales

#### Discos y sistemas de archivos montados

Comprobar si existen volúmenes adicionales, particiones sin montar o recursos NFS:

```shell
lsblk
cat /etc/fstab
```

#### Directorios y archivos escribibles

Identificar directorios con escritura para otros. Estos resultados no cubren necesariamente permisos concedidos por grupo o ACL:

```shell
find / -path /proc -prune -o -type d -perm -o+w 2>/dev/null
```

Y para buscar scripts o archivos de configuración con permisos de escritura para otros (`world-writable`):

```shell
find / -path /proc -prune -o -type f -perm -o+w 2>/dev/null
```

#### Binarios con SUID / SGID

Los ejecutables SUID (`4000`) normalmente se ejecutan con el UID efectivo de su propietario; los SGID (`2000`), con el GID efectivo del grupo propietario. El impacto depende del binario, propietario y opciones de montaje, como `nosuid`. No todos permiten escalar privilegios.

```shell
find / -type f \( -perm -4000 -o -perm -2000 \) -exec ls -l {} \; 2>/dev/null
```

#### Linux Capabilities

Las capacidades de Linux dividen los privilegios de `root` en permisos específicos y granulares asignados directamente a ejecutables:

```shell
getcap -r / 2>/dev/null
```

Por ejemplo, `cap_setuid` sobre un intérprete merece revisión, pues podría permitir cambiar el UID del proceso. Su efecto depende de los conjuntos de capacidades y de restricciones como los espacios de nombres y el montaje.


### 5. Búsqueda de credenciales (Credential Hunting)

#### Historial de comandos

Frecuentemente los administradores y usuarios pasan contraseñas como parámetros en la línea de comandos, conectan por SSH o clonan repositorios con tokens embebidos:

```shell
cat ~/.bash_history
cat ~/.zsh_history
```

Para buscar historiales de todos los usuarios en el disco:

```shell
find / -type f \( -name "*_history" -o -name "*_hist" \) -exec ls -l {} \; 2>/dev/null
```

#### Claves SSH y archivos de configuración

Revisar las carpetas personales en busca de pares de claves SSH que permitan movimiento lateral o acceso interactivo estable:

```shell
ls -la ~/.ssh/
find /home -name "id_rsa*" 2>/dev/null
```

Buscar contraseñas en archivos de texto, scripts y configuraciones:

```shell
grep -rnwi "password" /var/www/ 2>/dev/null
grep -rnwi "DB_PASSWORD" /etc/ 2>/dev/null
```


## Enumeración local en Windows

### 1. Toma de conciencia situacional (Situational Awareness)

El modelo de seguridad de Windows se basa en principios de seguridad (Security Principals), identificadores de seguridad (SID), descriptores de seguridad y tokens de acceso:

![Diagrama del proceso de autorización en Windows. El token del sujeto con User SID, Group SIDs y Privilegios se evalúa contra la DACL y ACEs del objeto para tomar la decisión de acceso.](../assets/img/posts/enumeracion-local/autorizacion-windows.png)
_Proceso de verificación de autorización en Windows: el token de acceso se contrasta con la DACL del objeto. Imagen incluida en HTB Academy; [fuente original indicada por HTB: Microsoft](https://learn.microsoft.com/en-us/windows/security/identity-protection/access-control/security-principals). Refleja el modelo conceptual de autorización._

#### Información de red e interfaces

Determinar si la máquina tiene múltiples interfaces de red (dual-homed), su sufijo DNS y la tabla ARP:

```cmd
ipconfig /all
arp -a
route print
```

#### Identificación de protecciones (Antivirus, EDR y AppLocker)

Es fundamental identificar qué motores de protección están activos para anticipar bloqueos en la ejecución de scripts o binarios:

```powershell
Get-MpComputerStatus
```

Verificar si AppLocker está activo y qué directivas de restricción de ejecutables, scripts o instaladores están vigentes:

```powershell
Get-AppLockerPolicy -Effective | select -ExpandProperty RuleCollections
```


### 2. Información del sistema operativo y nivel de parches

#### Información general del sistema (`systeminfo`)

Proporciona el nombre del host, versión del sistema operativo, arquitectura, fecha de instalación original, tiempo de arranque y parches instalados:

```cmd
systeminfo
```

La compilación y las actualizaciones instaladas ayudan a investigar vulnerabilidades, pero ninguna lista de hotfixes es completa por sí sola. Contrasta los boletines del fabricante, las actualizaciones acumulativas y la configuración del equipo.

#### Enumeración de parches y HotFixes

Si `systeminfo` no muestra los parches debido a restricciones de permisos, se pueden consultar a través de WMI o PowerShell:

```cmd
wmic qfe
```

```powershell
Get-HotFix | Format-Table -AutoSize
```

#### Variables de entorno del sistema

```cmd
set
```

Variables clave a revisar:
- `PATH`: Rutas utilizadas en determinadas búsquedas de ejecutables o bibliotecas. Una carpeta escribible puede ser relevante, pero el orden depende del programa y de las opciones de carga.
- `USERPROFILE` / `APPDATA`: Rutas de perfiles de usuario.
- `LOGONSERVER` y `USERDOMAIN`: Información sobre controladores de dominio y membresía en Active Directory.

#### Programas y Software instalado

Las aplicaciones de terceros instaladas (como FileZilla, XAMPP, vCenter, software de backup) pueden tener servicios mal configurados o almacenar credenciales en texto plano:

Consulta las entradas de desinstalación del registro, teniendo en cuenta que no constituyen un inventario completo:

```powershell
Get-ItemProperty 'HKLM:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*',
  'HKLM:\Software\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\*' -ErrorAction SilentlyContinue |
  Select-Object DisplayName, DisplayVersion, Publisher
```

Evita usar `Win32_Product` como inventario rutinario: puede activar comprobaciones de integridad y reparaciones de paquetes MSI. `wmic`, además, no está disponible en todas las versiones actuales.


### 3. Procesos, servicios y comunicaciones

#### Procesos en ejecución y servicios asociados

```cmd
tasklist /svc
```

Es crucial distinguir los procesos estándar del sistema operativo (`smss.exe`, `csrss.exe`, `winlogon.exe`, `services.exe`, `lsass.exe`, `svchost.exe`) de los procesos y servicios instalados por software de terceros.

#### Conexiones de red y puertos en escucha

Identificar servicios locales que no están expuestos al exterior pero pueden ser atacados internamente:

```cmd
netstat -ano
```

#### Servicios de Windows y rutas inseguras (Unquoted Service Paths)

Un vector clásico ocurre cuando un servicio de Windows se ejecuta con privilegios de `SYSTEM` y la ruta de su ejecutable contiene espacios y carece de comillas (por ejemplo, `C:\Program Files\Mi App\service.exe`). El sistema intentará buscar secuencialmente:
1. `C:\Program.exe`
2. `C:\Program Files\Mi.exe`
3. `C:\Program Files\Mi App\service.exe`

Para que la ruta represente un riesgo deben concurrir otras condiciones, como permisos de escritura en una ubicación candidata y una forma de provocar o esperar el inicio del servicio. Comprueba también la cuenta del servicio y las ACL; una ruta sin comillas no demuestra por sí sola una escalada.

Para listar servicios configurados:

```powershell
Get-CimInstance Win32_Service | Select-Object Name, DisplayName, PathName, StartName, StartMode
```


### 4. Usuarios, grupos y privilegios asignados

#### Contexto del usuario actual y privilegios (`whoami /priv`)

```cmd
whoami /user
whoami /priv
whoami /groups
```

Los privilegios de usuario (`User Rights Assignment`) otorgan derechos específicos que pueden ser abusados para elevar privilegios directamente:

| Privilegio | Descripción y Vector de Abuso Potencial |
| :--- | :--- |
| `SeImpersonatePrivilege` | Permite suplantar tokens de autenticación de clientes. Abusable mediante herramientas de tipo Potato (JuicyPotato, PrintSpoofer, RoguePotato, GodPotato) para obtener sesión como `NT AUTHORITY\SYSTEM`. |
| `SeAssignPrimaryTokenPrivilege` | Permite asignar un token primario a un proceso bajo determinadas condiciones; no es intercambiable con `SeImpersonatePrivilege`. |
| `SeDebugPrivilege` | Permite adjuntar depuradores o abrir cualquier proceso del sistema. Abusable para volcar la memoria de `lsass.exe` o inyectar código en procesos SYSTEM. |
| `SeTakeOwnershipPrivilege` | Permite tomar posesión de cualquier objeto securable (archivos, claves de registro, servicios). Permite cambiar la DACL y reemplazar binarios privilegiados. |
| `SeBackupPrivilege` | Permite saltarse las restricciones de lectura en archivos para backup. Permite extraer los archivos `SAM` y `SYSTEM` del registro. |
| `SeRestorePrivilege` | Permite sobreescribir archivos del sistema ignorando DACLs para restaurar backups. |
| `SeLoadDriverPrivilege` | Permite cargar controladores en modo kernel. Permite cargar drivers vulnerables conocidos (BYOVD). |

#### Inspección de `SeDebugPrivilege` y volcado de LSASS

Cuando una cuenta posee `SeDebugPrivilege` habilitado en las políticas locales de seguridad:

![Directiva de asignación de derechos de usuario mostrando 'Debug programs' asignado al grupo Administrators](../assets/img/posts/enumeracion-local/privilegio-depuracion.png)
_Directiva de asignación de derechos de usuario en Windows para 'Depurar programas'._

Es posible interactuar directamente con procesos críticos como `lsass.exe` para generar volcados de memoria y extraer hashes NTLM o credenciales en texto plano:

![Administrador de tareas de Windows mostrando el proceso lsass.exe seleccionado con la opción 'Crear archivo de volcado' destacada](../assets/img/posts/enumeracion-local/lsass-volcado.png)
_Generación de un volcado de memoria de LSASS mediante permisos de depuración._

#### Toma de posesión de archivos con `SeTakeOwnershipPrivilege`

El privilegio `SeTakeOwnershipPrivilege` permite que un usuario modifique el propietario de cualquier archivo de configuración crítica o binario de servicio:

![Ventana de configuración avanzada de seguridad para web.config mostrando la opción de cambiar propietario y la lista de permisos](../assets/img/posts/enumeracion-local/propietario-web-config.png)
_Ventana de configuración de seguridad donde se transfiere la propiedad de un archivo protegido._

![Editor de directivas de grupo local mostrando la política 'Tomar posesión de archivos u otros objetos' con advertencia de riesgos de seguridad](../assets/img/posts/enumeracion-local/directiva-tomar-posesion.png)
_Política de grupo local configurando el derecho de 'Tomar posesión de archivos u otros objetos'._

#### Usuarios y grupos locales

```cmd
net user
net localgroup
net localgroup administrators
query user
```

#### Grupos locales y de dominio de alto impacto

Estar presente en ciertos grupos integrados ofrece vectores directos de elevación:
- **Backup Operators:** Sus privilegios de copia y restauración pueden dar acceso a datos sensibles si están disponibles y se utilizan mediante las API correspondientes.
- **Server Operators:** En controladores de dominio, puede otorgar capacidad para administrar servicios y realizar otras tareas privilegiadas; verifica las políticas efectivas.
- **Print Operators:** Sus derechos sobre impresoras y controladores dependen de la versión y las políticas de instalación.
- **Hyper-V Administrators:** La administración de máquinas virtuales puede comprometer sus sistemas invitados, incluidos posibles controladores de dominio virtualizados.
- **Event Log Readers:** Puede permitir leer registros sensibles; su contenido y permisos varían según el canal y la configuración.
- **DnsAdmins:** En entornos con DNS de Active Directory, la configuración delegada del servicio puede representar una vía de alto impacto; no garantiza por sí sola control administrativo.

#### User Account Control (UAC)

El control de cuentas de usuario impide que aplicaciones utilicen privilegios administrativos completos a menos que se eleven explícitamente:

![Diálogo de User Account Control solicitando confirmación para permitir que el Editor del Registro realice cambios en el equipo](../assets/img/posts/enumeracion-local/aviso-uac.png)
_Solicitud típica de elevación mediante User Account Control (UAC)._

Una cuenta perteneciente a Administrators puede operar con un token filtrado de integridad media. Comprueba el token efectivo antes de considerar que la sesión está elevada; la elevación y cualquier prueba de UAC deben ajustarse a la autorización concedida.


### 5. Búsqueda de credenciales en Windows

#### Credenciales guardadas (`cmdkey`)

Windows permite almacenar credenciales para inicios de sesión remotos (RDP, carpetas compartidas):

```cmd
cmdkey /list
```

![Ventana de conexión a escritorio remoto mostrando una conexión configurada para el usuario inlanefreight\\bob con credenciales guardadas](../assets/img/posts/enumeracion-local/credenciales-rdp.png)
_Credenciales de dominio almacenadas en el Administrador de Credenciales de Windows para conexiones RDP._

La presencia de entradas no implica que sus contraseñas puedan leerse ni que puedan utilizarse con `runas /savecred`: depende del tipo de credencial y de la configuración. Documenta únicamente lo permitido por el alcance.

#### Notas rápidas (Sticky Notes)

La aplicación Sticky Notes almacena notas del usuario en una base de datos SQLite local (`StickyNotes.db` o `plum.sqlite`):

![DB Browser for SQLite mostrando el resultado de una consulta SQL sobre la tabla Note, revelando notas que contienen texto y credenciales de vCenter](../assets/img/posts/enumeracion-local/sticky-notes-sqlite.png)
_Ejemplo de inspección de notas en SQLite del laboratorio de HTB. La captura contiene credenciales de ejemplo del laboratorio._

Ruta habitual:
```text
%LocalAppData%\Packages\Microsoft.MicrosoftStickyNotes_8wekyb3d8bbwe\LocalState\plum.sqlite
```

#### Historial de consola de PowerShell

Cuando está disponible y configurado, PSReadLine puede guardar el historial de sesiones interactivas de consola. No representa todos los comandos ejecutados mediante PowerShell:

```powershell
Get-Content (Get-PSReadLineOption).HistorySavePath
```

Ruta estándar:
```text
%APPDATA%\Microsoft\Windows\PowerShell\PSReadLine\ConsoleHost_history.txt
```

#### Archivos de instalación desatendida y configuración

```cmd
dir /s /b C:\Unattend.xml
dir /s /b C:\sysprep.inf
dir /s /b C:\sysprep.xml
```


## Herramientas automatizadas de enumeración

Cuando la situación operativa permite ejecutar herramientas auxiliares, las siguientes utilidades condensan cientos de comprobaciones en minutos:

### En Linux
- **[LinPEAS](https://github.com/carlospolop/PEASS-ng/tree/master/linPEAS):** Automatiza numerosas comprobaciones y destaca hallazgos que requieren revisión manual; sus colores no confirman una vulnerabilidad.
- **[LinEnum](https://github.com/rebootuser/LinEnum):** Script clásico y ligero en Bash para recopilación rápida de configuraciones del sistema.
- **[linux-exploit-suggester](https://github.com/mzet-/linux-exploit-suggester):** Analiza la versión del kernel y sugiere CVEs potenciales.

### En Windows
- **[winPEAS](https://github.com/carlospolop/PEASS-ng/tree/master/winPEAS):** Versión para Windows de PEASS-ng, disponible en script `.bat` y ejecutable compilado `.exe`.
- **[Seatbelt](https://github.com/GhostPack/Seatbelt):** Proyecto en C# enfocado en comprobaciones de seguridad orientadas a auditorías y toma de conciencia situacional.
- **[PowerUp](https://github.com/PowerShellMafia/PowerSploit/blob/master/Privesc/PowerUp.ps1) / [SharpUp](https://github.com/GhostPack/SharpUp):** Scripts en PowerShell y C# diseñados para identificar malas configuraciones de servicios, permisos de registro y tareas.
- **[JAWS (Just Another Windows Privilege Escalation Script)](https://github.com/411Hall/JAWS):** Escrito en PowerShell 2.0 para garantizar compatibilidad con versiones antiguas de Windows.
- **[WES-NG (Windows Exploit Suggester - Next Generation)](https://github.com/bitsadmin/wesng):** Compara la salida de `systeminfo` con una base de datos actualizada de parches de Microsoft.
- **[Sysinternals Suite](https://docs.microsoft.com/en-us/sysinternals/):** Herramientas legítimas de Microsoft como `AccessChk.exe` (auditoría de permisos de objetos y servicios) y `PipeList.exe` (enumeración de Named Pipes).


## Resumen de comandos: Linux y Windows

| Vector de Enumeración | Linux | Windows |
| :--- | :--- | :--- |
| **Identidad actual** | `whoami`, `id` | `whoami`, `echo %USERNAME%` |
| **Privilegios especiales** | `sudo -l` | `whoami /priv` |
| **Membresía de grupos** | `groups`, `id` | `whoami /groups`, `net localgroup` |
| **Información del SO** | `cat /etc/os-release`, `uname -a` | `systeminfo`, `Get-CimInstance Win32_OperatingSystem` |
| **Parches y actualizaciones** | `dpkg -l`, `rpm -qa` | `systeminfo`, `Get-HotFix` |
| **Variables de entorno** | `env`, `echo $PATH` | `set`, `Get-ChildItem Env:` |
| **Direccionamiento de red** | `ip a`, `ifconfig` | `ipconfig /all` |
| **Tabla de rutas y ARP** | `ip route`, `arp -a` / `ip neigh` | `route print`, `arp -a` |
| **Puertos y sockets en escucha** | `ss -tuln`, `netstat -tuln` | `netstat -ano` |
| **Procesos en ejecución** | `ps aux` | `tasklist /svc`, `Get-Process` |
| **Servicios del sistema** | `systemctl list-units --type=service` | `sc query`, `Get-Service` |
| **Tareas programadas** | `ls -la /etc/cron*`, `crontab -l` | `schtasks /query /fo LIST /v` |
| **Unidades de almacenamiento** | `lsblk`, `df -h`, `cat /etc/fstab` | `Get-CimInstance Win32_LogicalDisk` |
| **Directorios escribibles** | `find / -writable -type d 2>/dev/null` | `icacls <ruta>` |
| **Permisos / Binarios especiales** | `find / -perm -4000 -type f 2>/dev/null` | `sc.exe qc <servicio>`, `sc.exe sdshow <servicio>` |
| **Historial de comandos** | `history`, `cat ~/.bash_history` | `Get-Content (Get-PSReadLineOption).HistorySavePath` |
| **Búsqueda de credenciales** | `grep -rnwi "password" /var/www/` | `cmdkey /list`, búsqueda en `Unattend.xml` |


## Orden recomendado de trabajo

La enumeración local no es una lista de verificación desordenada, sino un proceso iterativo y metódico:

1. **Situación Inicial:** Orientarse inmediatamente ejecutando comandos básicos de identidad, permisos y red (`whoami`, `id` / `whoami /priv`, direccionamiento y estado de protecciones).
2. **Priorizar Victorias Rápidas (Low-Hanging Fruit):**
   - En Linux: Revisar inmediatamente `sudo -l`, comprobar pertenencia a grupos como `docker` o `lxd`, y escanear binarios SUID y capabilities.
   - En Windows: Revisar `whoami /priv` (presencia de `SeImpersonatePrivilege`), servicios con rutas sin comillas y credenciales almacenadas en `cmdkey`.
3. **Internos y Servicios:** Identificar servicios que escuchan exclusivamente en interfaces de bucle invertido (`localhost`) y tareas programadas que ejecutan scripts modificables.
4. **Caza de Credenciales:** Examinar historiales de consola, archivos de configuración, respaldos, claves SSH y bases de datos locales, respetando el alcance y minimizando la exposición de secretos.
5. **Automatización Cautelosa:** Utilizar scripts automáticos únicamente cuando las restricciones operativas lo permitan y validar manualmente cada hallazgo.
6. **Evidencia y remediación:** Registrar host, identidad, comandos, permisos observados y condiciones necesarias. Recomendar mínimo privilegio, permisos restrictivos, gestión de secretos y actualización de componentes.

## Fuentes y lecturas

Este artículo sintetiza los módulos de HTB Academy conservados en el vault, principalmente [Linux Privilege Escalation](https://academy.hackthebox.com/module/details/51) y [Windows Privilege Escalation](https://academy.hackthebox.com/module/details/67); también utiliza la metodología y el diagrama de [Footprinting](https://academy.hackthebox.com/module/details/112) y las consideraciones de transferencia de herramientas de [File Transfers](https://academy.hackthebox.com/module/details/24). Las capturas de Windows proceden de la copia en PDF del módulo de HTB conservada en el vault y se incluyen localmente en el blog.

- [GTFOBins: binarios Unix y funcionalidades relevantes](https://gtfobins.github.io/).
- [Microsoft: identificadores y principios de seguridad](https://learn.microsoft.com/en-us/windows/security/identity-protection/access-control/security-principals).
- [Microsoft: privilegios en Windows](https://learn.microsoft.com/en-us/windows/win32/secauthz/privileges).

## Temas relacionados en Red2Blue

- [[Ciberseguridad/fundamentos/fundamentos-linux|Fundamentos de Linux]]
- [[Ciberseguridad/writeups/anonymous-tryhackme|Anonymous | TryHackMe]]
- [[Ciberseguridad/laboratorios/index|Laboratorios]]
