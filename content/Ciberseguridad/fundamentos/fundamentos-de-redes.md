---
title: "Fundamentos de Redes para Ciberseguridad"
date: 2026-11-04
description: "Guía completa de fundamentos de redes: modelos OSI y TCP/IP, direccionamiento IPv4/IPv6, subnetting, VLANs, protocolos esenciales (DNS, DHCP, ARP, TCP/UDP) y análisis defensivo y ofensivo."
categories: [Learning, Fundamentos]
tags: [redes, networking, tcp-ip, osi, ipv4, subnetting, vlans, ciberseguridad]
toc: true
mermaid: true
aliases: ["posts/fundamentos-de-redes"]
---

## Introducción al Networking en Ciberseguridad

Una red informática permite que dos o más sistemas informáticos se comuniquen e intercambien información. En el mundo real, existe una amplia variedad de **topologías** (malla, estrella, árbol, anillo), **medios físicos** (cobre/Ethernet, fibra óptica, enlaces inalámbricos) y **protocolos de comunicación** (TCP, UDP, IP, ICMP) diseñados para coordinar el transporte de datos.

Para cualquier profesional de ciberseguridad —ya sea en roles defensivos (SOC, Blue Team) u ofensivos (Red Team, Pentesting)— comprender el funcionamiento interno de las redes no es opcional: es el cimiento absoluto. Cuando una regla de red falla o un paquete es descartado silenciosamente, quien no domina la pila de red no puede distinguir si se enfrenta a un cortafuegos activo, a una ruta estática mal configurada o a un vector de ataque.

### El peligro de las redes planas vs. Segmentación en profundidad

Configurar una **red plana** (donde todos los dispositivos conviven en un mismo segmento `/24` o `/16` sin divisiones lógicas) es sencillo a nivel operativo. Sin embargo, en términos de seguridad es equivalente a construir una casa en medio de un terreno abierto y considerar que es segura únicamente porque la puerta principal tiene cerradura. Si un intruso cruza el perímetro, tiene línea de visión directa hacia cada habitación.

Mediante la **segmentación de redes** y el principio de defensa en profundidad, colocamos capas sucesivas de contención:

1. **Listas de Control de Acceso (ACLs):** Son como colocar una valla perimetral con puntos de control definidos. Un atacante podría saltar la valla, pero ese movimiento resulta anómalo y despierta sospechas inmediatas. *¿Por qué la red de impresoras intentaría abrir conexiones HTTP hacia los servidores de bases de datos?*
2. **Visibilidad y Mapeo de Flujos:** Equivale a iluminar cada rincón del edificio. Al documentar qué tráfico está permitido y esperado, cualquier anomalía salta a la vista. *¿Por qué una estación de trabajo de recepción necesita comunicarse con servidores internos por puertos de gestión SSH?*
3. **Sistemas de Detección/Prevención de Intrusiones (IDS/IPS):** Al igual que colocar detectores volumétricos y alarmas en accesos sensibles, sistemas como Snort o Suricata detectan y bloquean barridos de puertos y tráfico malicioso antes de que se consolide el movimiento lateral.

![Diagrama de red que conecta una red doméstica (Work From Home) con la red corporativa a través del proveedor de servicios de Internet (ISP)](../assets/img/posts/fundamentos-redes/module-34-001.png)
_Figura 1: Interconexión típica entre una red doméstica de teletrabajo y la red corporativa a través de un ISP._

En una arquitectura corporativa sana, como la ilustrada arriba, la infraestructura debería subdividirse al menos en los siguientes segmentos aislados:
- **Zona Desmilitarizada (DMZ):** Para servidores públicos (web, correo externo), de modo que si se ven comprometidos, no tengan ruta directa a la red interna.
- **Red de Estaciones de Trabajo (Clients):** Con aislamiento entre hosts (*Host-Based Firewalls*) para mitigar movimientos laterales y ataques de envenenamiento ARP/LLMNR.
- **Red de Gestión/Administración:** Acceso restringido exclusivamente a switches, routers y consolas de gestión de hipervisores.
- **Red de Telefonía IP (VoIP):** Aislada tanto por calidad de servicio (prioridad de tráfico) como para evitar escuchas no autorizadas.
- **Red de Impresoras e IoT:** Aislada por completo; las impresoras son objetivos críticos para robo de credenciales mediante peticiones NTLM y rara vez deben tener salida directa a Internet.

### Caso real: El descuido de cálculo en una auditoría

En las auditorías de seguridad, asumir configuraciones por defecto sin comprobarlas suele costar caro. La gran mayoría de redes pequeñas y medianas emplean máscaras `/24` (255.255.255.0). Muchos auditores novatos configuran sus interfaces con esa máscara automáticamente. 

Supongamos el siguiente esquema real donde la empresa dividió su red utilizando una máscara `/25` (255.255.255.128):

* **Gateway de Servidores:** `10.20.0.1/25` (Rango útil: `10.20.0.1` a `10.20.0.126`)
* **Controlador de Dominio (DC):** `10.20.0.10/25`
* **Gateway de Estaciones de Trabajo:** `10.20.0.129/25` (Rango útil: `10.20.0.129` a `10.20.0.254`)
* **Equipo de Usuario:** `10.20.0.200/25`
* **IP asignada al Auditor:** `10.20.0.252` con máscara configurada manualmente como `/24` y puerta de enlace apuntando a `10.20.0.1`.

Al intentar comunicarse con el Controlador de Dominio (`10.20.0.10`), el equipo del auditor interpretó que pertenecía a su misma subred local `/24` y envió peticiones ARP directas en el dominio de difusión de los clientes. Como el DC estaba en la subred inferior (`/25`), las peticiones jamás llegaron al gateway y el auditor concluyó erróneamente que el servidor central estaba apagado o inaccesible, perdiendo el objetivo más crítico de la prueba. 

Comprender la matemática y la lógica de enrutamiento evita estos errores operativos.

## Tipos y Topologías de Red

Las redes se clasifican atendiendo tanto a su alcance geográfico como a la forma física y lógica en que se interconectan sus nodos.

### Clasificación por Alcance

| Tipo de Red | Nombre Completo | Alcance y Definición Práctica |
| :--- | :--- | :--- |
| **LAN** | *Local Area Network* | Red local que abarca un área limitada (hogar, oficina, edificio). Alta velocidad y propiedad privada. |
| **WAN** | *Wide Area Network* | Red de área amplia que interconecta múltiples LANs a nivel geográfico amplio (ciudades, países o continentes). Internet es la mayor WAN existente. |
| **WLAN** | *Wireless LAN* | Red local basada en estándares inalámbricos (Wi-Fi / IEEE 802.11). |
| **VPN** | *Virtual Private Network* | Túnel lógico y cifrado que une sedes remotas o teletrabajadores sobre una red pública e insegura. |
| **PAN / WPAN** | *Personal Area Network* | Red personal de muy corto alcance (Bluetooth, NFC, periféricos personales). |
| **MAN** | *Metropolitan Area Network* | Red que cubre un área metropolitana o campus universitario interconectado por fibra dedicada. |

![Esquema conceptual de una red de área local (LAN)](../assets/img/posts/fundamentos-redes/module-289-002.png)
_Figura 2: Estructura típica de una red LAN doméstica o de pequeña oficina._

![Interconexión de múltiples redes a través de una red de área amplia (WAN)](../assets/img/posts/fundamentos-redes/module-289-001.png)
_Figura 3: Interconexión WAN: múltiples redes locales conectándose a través de la infraestructura del proveedor de servicios._

### Topologías de Red

La topología define la estructura de conexiones entre los equipos participantes:

#### 1. Punto a Punto (P2P) y Bus
* **Punto a Punto:** Conexión directa y exclusiva entre dos dispositivos. Máxima simplicidad, pero no escalable.
* **Bus:** Todos los nodos comparten un único canal de transmisión central (troncal). Económica en cableado, pero si el cable troncal sufre un corte o rotura, toda la red queda inoperativa.

![Topología Punto a Punto](../assets/img/posts/fundamentos-redes/module-34-009.png)
_Punto a Punto._

![Topología en Bus](../assets/img/posts/fundamentos-redes/module-34-008.png)
_Topología en Bus._

#### 2. Estrella y Anillo
* **Estrella:** Todos los nodos se conectan a un concentrador o conmutador central (*switch*). Es la topología más extendida hoy en día. Si un cable de terminal falla, solo ese terminal pierde conectividad; sin embargo, el conmutador representa un punto único de fallo (*SPOF*).
* **Anillo:** Cada nodo se conecta exactamente a dos nodos adyacentes formando un circuito cerrado. La información viaja en una sola dirección; un corte en el anillo interrumpe el ciclo salvo que existan anillos dobles redundantes (como en FDDI).

![Topología en Estrella](../assets/img/posts/fundamentos-redes/module-34-007.png)
_Topología en Estrella._

![Topología en Anillo](../assets/img/posts/fundamentos-redes/module-34-006.png)
_Topología en Anillo._

#### 3. Malla (Mesh), Árbol, Híbrida y Daisy Chain
* **Malla (Mesh):** Los dispositivos cuentan con múltiples conexiones redundantes entre sí. Si un enlace cae, el tráfico se redirige automáticamente por rutas alternativas. Es la base de la columna vertebral (*backbone*) de Internet y de entornos de alta disponibilidad.
* **Árbol (Tree):** Estructura jerárquica con un nodo raíz central que ramifica hacia switches secundarios y nodos finales. Muy empleada en redes empresariales corporativas.
* **Híbrida:** Combinación de dos o más topologías distintas adaptadas a las necesidades físicas del edificio o campus.
* **Daisy Chain (Conexión en cadena):** Nodos conectados en serie uno tras otro.

![Topología en Malla](../assets/img/posts/fundamentos-redes/module-34-005.png)
_Topología en Malla._

![Topología en Árbol](../assets/img/posts/fundamentos-redes/module-34-004.png)
_Topología en Árbol._

![Topología Híbrida](../assets/img/posts/fundamentos-redes/module-34-003.png)
_Topología Híbrida._

![Topología Daisy Chain](../assets/img/posts/fundamentos-redes/module-34-002.png)
_Topología en Cadena (Daisy Chain)._

### Proxies en la Arquitectura de Red

Un **servidor proxy** actúa como intermediario entre un cliente emisor y el servidor destino final, interceptando peticiones para inspección, filtrado, almacenamiento en caché o anonimización:

* **Forward Proxy (Proxy Directo):** Se sitúa delante de los clientes internos. Cuando un usuario de la empresa quiere navegar hacia Internet, la petición pasa por el proxy, el cual puede bloquear dominios maliciosos, inspeccionar certificados SSL/TLS o filtrar categorías no autorizadas. Los servidores de Internet solo ven la dirección IP pública del proxy.
* **Reverse Proxy (Proxy Inverso):** Se sitúa delante de uno o varios servidores web internos. Los usuarios de Internet se conectan al proxy creyendo que es el servidor web final. El proxy realiza balanceo de carga, terminación SSL/TLS y mitigación básica contra ataques DoS o inyecciones web.

![Esquema de funcionamiento de Forward Proxy](../assets/img/posts/fundamentos-redes/module-34-011.png)
_Forward Proxy (Protección / Control del Cliente)._

![Esquema de funcionamiento de Reverse Proxy](../assets/img/posts/fundamentos-redes/module-34-010.png)
_Reverse Proxy (Protección / Balanceo del Servidor)._

## Modelos de Referencia: OSI vs. TCP/IP

Para que fabricantes dispares de hardware y desarrolladores de software lograsen interoperabilidad, se crearon modelos conceptuales por capas.

### El Modelo OSI (7 Capas)

El modelo **Open Systems Interconnection (OSI)** de la ISO divide la comunicación en 7 niveles conceptuales:

| Nivel | Nombre | Función Principal | Dispositivos / Protocolos Típicos |
| :---: | :--- | :--- | :--- |
| **7** | **Aplicación** | Interfaz directa con el software de usuario. | HTTP, HTTPS, DNS, SSH, FTP, SMTP |
| **6** | **Presentación** | Formateo, compresión y cifrado de los datos. | SSL/TLS, ASCII, JPEG, MPEG |
| **5** | **Sesión** | Establecimiento, mantenimiento y cierre de sesiones lógicas. | RPC, NetBIOS, Sockets API |
| **4** | **Transporte** | Entrega extremo a extremo, control de flujo y multiplexación por puertos. | TCP, UDP |
| **3** | **Red** | Direccionamiento lógico global y determinación de la mejor ruta (enrutamiento). | IPv4, IPv6, ICMP, Routers |
| **2** | **Enlace de Datos** | Transferencia confiable nodo a nodo local y direccionamiento físico. | Ethernet, MAC, ARP, Switches |
| **1** | **Física** | Transmisión de señales eléctricas, ópticas o electromagnéticas binarias. | Cables de red, fibra, hubs, NICs |

![Representación visual de las 7 capas del modelo de referencia OSI](../assets/img/posts/fundamentos-redes/module-289-005.png)
_Figura 4: Las siete capas del modelo OSI, sus funciones y protocolos característicos._

### El Modelo TCP/IP (4 Capas)

El modelo **TCP/IP** (también conocido como *Internet Protocol Suite*) es el estándar pragmático sobre el que opera el Internet moderno. Condensa las funciones del modelo OSI en 4 niveles operativos:

1. **Capa de Aplicación:** Agrupa las capas 5, 6 y 7 de OSI. Gestiona la lógica de la aplicación y la comunicación directa (HTTP, DNS, SSH).
2. **Capa de Transporte:** Idéntica a la Capa 4 de OSI. Proporciona canales de comunicación con o sin conexión (TCP o UDP).
3. **Capa de Internet:** Equivalente a la Capa 3 de OSI. Se encarga del empaquetado, direccionamiento lógico y enrutamiento (IP, ICMP, ARP).
4. **Capa de Enlace / Acceso a la Red (*Link Layer*):** Combina las capas 1 y 2 de OSI. Maneja los aspectos físicos de transmisión y tramas de hardware (Ethernet, Wi-Fi).

![Capas del modelo TCP/IP](../assets/img/posts/fundamentos-redes/module-289-004.png)
_Modelo TCP/IP._

![Comparativa directa entre modelo OSI y modelo TCP/IP](../assets/img/posts/fundamentos-redes/module-289-003.png)
_Comparativa OSI vs. TCP/IP._

### Unidades de Datos de Protocolo (PDU) y Encapsulación

A medida que la información desciende por la pila del emisor, cada capa agrega su propia cabecera (*header*) con metadatos específicos. Este proceso se denomina **encapsulación**. En el receptor, ocurre el proceso inverso: **desencapsulación**.

Cada capa denomina a su bloque de datos mediante una **PDU (Protocol Data Unit)**:

* **Capa de Aplicación:** Datos puros (*Data / Payload*).
* **Capa de Transporte:** **Segmento** (en TCP) o **Datagrama** (en UDP). Incluye puertos origen y destino.
* **Capa de Red:** **Paquete** (*Packet*). Incluye direcciones IP de origen y destino.
* **Capa de Enlace:** **Trama** (*Frame*). Incluye direcciones MAC de origen y destino, y suma de verificación CRC.
* **Capa Física:** **Bits** (0s y 1s transmitidos por el medio).

![Correspondencia entre capas de modelos y Unidades de Datos de Protocolo (PDU)](../assets/img/posts/fundamentos-redes/module-34-013.png)
_Figura 5: Correspondencia entre niveles OSI/TCP-IP y sus respectivas PDUs._

![Flujo de datos y encapsulación desde el nodo emisor hasta el receptor](../assets/img/posts/fundamentos-redes/module-34-012.png)
_Figura 6: Flujo de encapsulación descendente en el emisor y desencapsulación ascendente en el receptor._

## Capa de Enlace y Direccionamiento Físico (L2)

La Capa 2 asegura que los dispositivos conectados al mismo segmento físico puedan identificarse e intercambiar tramas de información directamente.

### Direcciones MAC (*Media Access Control*)

Cada tarjeta de interfaz de red (**NIC**) dispone de un identificador físico único de **48 bits (6 bytes)**, grabado generalmente de fábrica en la memoria ROM del adaptador. Se representa mediante seis pares de dígitos hexadecimales separados por dos puntos o guiones:

`00:1A:2B:3C:4D:5F`

* **OUI (*Organizationally Unique Identifier*):** Los primeros 3 bytes (`00:1A:2B`) identifican al fabricante del chip de red (asignado por el IEEE).
* **NIC Specific:** Los últimos 3 bytes (`3C:4D:5F`) representan el identificador de serie individual asignado por el fabricante.

![Demostración del comando getmac en un entorno Windows](../assets/img/posts/fundamentos-redes/module-289-009.gif)
_Figura 7: Obtención de las direcciones MAC físicas en Windows mediante la herramienta `getmac`._

### El Protocolo ARP (*Address Resolution Protocol*)

Las direcciones IP son identificadores lógicos; sin embargo, para que una tarjeta de red envíe una trama Ethernet a otro equipo de su misma subred, necesita conocer obligatoriamente su dirección física **MAC**. Aquí entra en juego **ARP**:

1. **ARP Request (Broadcast):** Cuando el Host A (`192.168.1.10`) quiere enviar datos al Host B (`192.168.1.20`) pero no conoce su MAC, envía una trama a la dirección de difusión global:
   `FF:FF:FF:FF:FF:FF`
   Preguntando: *"¿Quién tiene la IP 192.168.1.20? Díganselo a 192.168.1.10"*.
2. **ARP Reply (Unicast):** Todos los equipos reciben la trama pero solo aquel con la IP solicitada responde directamente al emisor con su MAC real:
   *"Yo tengo esa IP, mi MAC es 00:1A:2B:3C:4D:5F"*.
3. **Caché ARP:** Ambos equipos almacenan esta relación IP-MAC temporalmente en su tabla ARP local para no saturar la red con continuos broadcasts.

![Resolución de direcciones MAC en un segmento local con ARP](../assets/img/posts/fundamentos-redes/module-289-008.png)
_Figura 8: Intercambio y resolución de direcciones físicas en el segmento de red local._

#### Implicaciones de Seguridad: Envenenamiento ARP (*ARP Spoofing*)
El protocolo ARP carece intrínsecamente de mecanismos de autenticación. Cualquier dispositivo puede emitir respuestas ARP no solicitadas (*Gratuitous ARP*) diciendo: *"La IP del Gateway ahora tiene mi dirección MAC"*. 

Esto permite a un atacante situarse en medio de toda la comunicación de la red local (**Man-in-the-Middle** o MitM), interceptando, inspeccionando o alterando el tráfico no cifrado en tránsito. La contramedida estándar en switches administrables es activar **Dynamic ARP Inspection (DAI)** respaldado por **DHCP Snooping**.

### Segmentación en Capa 2: VLANs y Trunking

Una **VLAN (Virtual Local Area Network)** divide un conmutador físico en múltiples dominios de difusión lógicos e independientes. Los equipos pertenecientes a una misma VLAN pueden comunicarse como si estuvieran en un switch dedicado; sin embargo, no pueden alcanzar a equipos de otra VLAN sin pasar obligatoriamente por un router o switch de capa 3.

#### Etiquetado IEEE 802.1Q
Cuando el tráfico de varias VLANs necesita viajar a través de un único cable entre switches (enlace troncal o *Trunk Link*), se inserta una etiqueta de 4 bytes en la trama Ethernet estándar bajo el estándar **IEEE 802.1Q**:

* **TPID (Tag Protocol Identifier):** Fijado en `0x8100` para identificar una trama 802.1Q.
* **TCI (Tag Control Information):** Contiene la prioridad de calidad de servicio (PCP), el flag DEI y el **VID (VLAN ID)** de 12 bits, que permite identificar hasta 4094 VLANs distintas.

![Estructura de la trama Ethernet IEEE 802.1Q con etiqueta VLAN insertada](../assets/img/posts/fundamentos-redes/module-34-024.png)
_Figura 9: Modificación de la trama Ethernet estándar mediante la inserción de la cabecera 802.1Q._

En sistemas operativos de auditoría o administración, es posible inspeccionar y analizar estas tramas etiquetadas directamente con analizadores de paquetes:

![Captura en Wireshark mostrando el análisis de una trama etiquetada con VLAN 802.1Q](../assets/img/posts/fundamentos-redes/module-34-020.png)
_Figura 10: Desglose de campos 802.1Q en Wireshark mostrando el identificador de VLAN asignado a la trama._

#### Vectores de Ataque contra VLANs: *VLAN Hopping*
Existen técnicas de ataque donde un nodo malicioso intenta saltar de una VLAN restringida a otra privilegiada:
1. **Switch Spoofing:** El atacante aprovecha protocolos automáticos de negociación de enlaces troncales como **DTP** (*Dynamic Trunking Protocol*) para convencer al switch de que su equipo es otro switch, obteniendo acceso a todas las VLANs que viajan por el trunk.
2. **Double Tagging (Doble Etiquetado):** El atacante envía una trama con dos etiquetas 802.1Q. El primer switch elimina la etiqueta exterior (correspondiente a la VLAN nativa) y el segundo switch procesa la trama interna enviándola a la VLAN víctima.

La recomendación fundamental de bastionado es deshabilitar la negociación automática de trunks en puertos de usuario, asignar los puertos explícitamente en modo *access* y cambiar la VLAN nativa por defecto (VLAN 1) por un ID no utilizado.

## Capa de Red y Direccionamiento Lógico (L3)

La Capa 3 se encarga del direccionamiento lógico universal y del enrutamiento de paquetes a través de múltiples redes intermedias.

### Direccionamiento IPv4

Una dirección IPv4 consta de **32 bits**, expresados convencionalmente en formato decimal punteado compuesto por **4 octetos** (valores de 0 a 255 cada uno):

`192.168.1.100` corresponde a `11000000.10101000.00000001.01100100` en binario.

Toda dirección IP se compone de dos secciones fundamentales:
1. **Parte de Red (*Network ID*):** Identifica el segmento o subred donde reside el equipo.
2. **Parte de Host (*Host ID*):** Identifica de forma unívoca al dispositivo concreto dentro de esa subred.

#### Clases Tradicionales de Direcciones IP

Originalmente el espacio de direcciones IPv4 se organizó en clases fijas:

| Clase | Rango del 1er Octeto | Máscara por Defecto | Prefijo CIDR | Propósito | N.º Hosts por Red |
| :---: | :---: | :---: | :---: | :--- | :--- |
| **A** | `1.0.0.0` - `126.255.255.255` | `255.0.0.0` | `/8` | Redes gigantescas | 16.777.214 |
| **B** | `128.0.0.0` - `191.255.255.255` | `255.255.0.0` | `/16` | Redes medianas/grandes | 65.534 |
| **C** | `192.0.0.0` - `223.255.255.255` | `255.255.255.0` | `/24` | Redes pequeñas locales | 254 |
| **D** | `224.0.0.0` - `239.255.255.255` | N/A | N/A | Tráfico Multicast | Multicast |
| **E** | `240.0.0.0` - `255.255.255.255` | N/A | N/A | Fines experimentales | Reservado |

*Nota:* La dirección `127.0.0.1` a `127.255.255.255` está reservada para el bucle local (*loopback*).

#### Direcciones Privadas (RFC 1918)
Para evitar el rápido agotamiento de IPv4, se reservaron tres rangos destinados a redes internas privadas no enrutables en el Internet público:

* **Clase A Privada:** `10.0.0.0` a `10.255.255.255` (`10.0.0.0/8`)
* **Clase B Privada:** `172.16.0.0` a `172.31.255.255` (`172.16.0.0/12`)
* **Clase C Privada:** `192.168.0.0` a `192.168.255.255` (`192.168.0.0/16`)

### Subnetting y Notación CIDR

Las clases fijas generaban un desperdicio masivo de direcciones. Por ello se introdujo el enrutamiento entre dominios sin clases (**CIDR** - *Classless Inter-Domain Routing*), que permite ajustar el tamaño de una subred de forma granular mediante la **máscara de subred**.

La máscara de subred indica matemáticamente cuántos bits pertenecen a la red mediante una operación lógica AND a nivel de bit. En notación CIDR, se indica simplemente con una barra seguida de la cantidad de bits en 1:

* `255.255.255.0` → `/24` (24 bits para red, 8 bits para hosts: 2⁸ − 2 = 254 hosts útiles).
* `255.255.255.128` → `/25` (25 bits para red, 7 bits para hosts: 2⁷ − 2 = 126 hosts útiles).
* `255.255.255.252` → `/30` (30 bits para red, 2 bits para hosts: 2² − 2 = 2 hosts útiles, ideal para enlaces punto a punto entre routers).

*Regla de oro:* En cualquier subred, la **primera dirección** es la dirección identificadora de la red y la **última dirección** es la dirección de difusión (*broadcast*). Ninguna de las dos puede asignarse a un host.

### Direccionamiento IPv6

Dado el agotamiento inevitable de las ~4.294 millones de direcciones IPv4, **IPv6** amplía el espacio de direccionamiento a **128 bits**, permitiendo un número virtualmente ilimitado de direcciones (2¹²⁸, aproximadamente 3,4 × 10³⁸).

* Se escribe en 8 grupos de 4 dígitos hexadecimales separados por dos puntos:
  `2001:0db8:85a3:0000:0000:8a2e:0370:7334`
* **Reglas de abreviación:**
  1. Se pueden omitir los ceros a la izquierda de cada bloque (`0db8` → `db8`).
  2. Uno o más bloques consecutivos de ceros pueden sustituirse una única vez por un doble dos puntos (`::`).
  `2001:db8:85a3::8a2e:370:7334`

#### Tipos de Direcciones en IPv6
* **Global Unicast:** Direcciones públicas enrutables en Internet (equivalente a IP pública IPv4, típicamente arrancan con `2000::/3`).
* **Link-Local (`fe80::/10`):** Obligatorias en cada interfaz; operan únicamente dentro del segmento físico local.
* **Loopback (`::1`):** Equivalente a `127.0.0.1`.
* **Multicast (`ff00::/8`):** En IPv6 no existe el concepto de *broadcast*; todo el tráfico de descubrimiento se gestiona eficientemente mediante multicast a través del protocolo **NDP** (*Neighbor Discovery Protocol*).

## Capa de Transporte: TCP vs. UDP (L4)

La Capa 4 es responsable de la transferencia de datos entre aplicaciones mediante el uso de **puertos**.

### TCP (*Transmission Control Protocol*)

TCP es un protocolo **orientado a conexión**, confiable y con control de congestión y errores. Garantiza que todos los datos lleguen a su destino intactos y en el orden exacto en el que fueron transmitidos.

#### El Apretón de Manos de Tres Vías (*TCP Three-Way Handshake*)
Antes de enviar un solo byte de datos de aplicación, el cliente y el servidor deben sincronizar sus números de secuencia:

```
    Cliente                                   Servidor
       |                                         |
       | ------------ [SYN] -------------------> |  (1. Cliente solicita sincronización)
       |                                         |
       | <--------- [SYN, ACK] ----------------- |  (2. Servidor confirma y solicita la suya)
       |                                         |
       | ------------ [ACK] -------------------> |  (3. Cliente confirma recepción)
       |                                         |
    [CONEXIÓN ESTABLECIDA - COMIENZA TRANSMISIÓN DE DATOS]
```

Al terminar la transmisión, el cierre de la conexión se realiza mediante el intercambio de paquetes con el flag **FIN** (*Finish*) o abruptamente con **RST** (*Reset*).

#### Banderas TCP (*TCP Flags*)
Las cabeceras TCP contienen banderas de 1 bit que definen el estado de la conexión:
* **SYN (Synchronize):** Inicia la conexión.
* **ACK (Acknowledgment):** Confirma la recepción de datos o paquetes previos.
* **FIN (Finish):** Solicita el cierre ordenado de la sesión.
* **RST (Reset):** Aborta y reinicia una conexión ante anomalías o puertos cerrados.
* **PSH (Push):** Indica al receptor que entregue los datos a la aplicación inmediatamente sin esperar a llenar el buffer.
* **URG (Urgent):** Marca datos que deben procesarse con prioridad.

*Relevancia en escaneos de seguridad:* Herramientas como Nmap manipulan estas banderas para inferir el estado de un puerto (abierto, cerrado o filtrado) sin completar la conexión completa (escaneo *SYN Stealth Scan* o escaneos *NULL*, *FIN*, *Xmas*).

### UDP (*User Datagram Protocol*)

UDP es un protocolo **no orientado a conexión**, sin acuse de recibo y sin retransmisión de paquetes perdidos. Es extremadamente ligero y rápido, diseñado para servicios donde la baja latencia prima sobre la pérdida ocasional de paquetes (streaming de audio/vídeo, llamadas VoIP, consultas DNS y juegos en línea).

### Puertos y Sockets

Un **puerto** es una abstracción de software de 16 bits (rango de 0 a 65535) que permite al sistema operativo encaminar el tráfico entrante al proceso o aplicación correspondiente. Un **socket** es la combinación de una dirección IP y un puerto (ej. `192.168.1.50:443`).

* **Puertos bien conocidos (*Well-Known*):** 0 al 1023 (HTTP 80, HTTPS 443, SSH 22, DNS 53).
* **Puertos registrados:** 1024 al 49151 (MySQL 3306, RDP 3389, MSSQL 1433).
* **Puertos dinámicos / efímeros:** 49152 al 65535 (asignados dinámicamente por el cliente para el origen de la conexión).

![Inspección de puertos y conexiones activas con netstat](../assets/img/posts/fundamentos-redes/module-289-007.gif)
_Figura 11: Inspección de conexiones activas y puertos en estado de escucha (*LISTENING*) con el comando `netstat`._

## Servicios e Infraestructura Crítica de Red

Cualquier entorno de red corporativo o doméstico depende de un conjunto de servicios auxiliares fundamentales para operar.

### DHCP (*Dynamic Host Configuration Protocol*)

DHCP automatiza la asignación de configuraciones IP, evitando la laboriosa y propensa a errores tarea de configurar cada dispositivo manualmente.

#### El Proceso DORA
Cuando un equipo se conecta al medio de red, adquiere sus parámetros siguiendo cuatro pasos:

1. **Discover (Descubrimiento):** El cliente envía un broadcast UDP (puerto 67) buscando algún servidor DHCP disponible.
2. **Offer (Oferta):** El servidor DHCP responde ofreciendo una IP disponible, máscara, gateway y servidores DNS.
3. **Request (Petición):** El cliente selecciona una oferta y solicita formalmente el uso de esa dirección.
4. **Acknowledge (Reconocimiento):** El servidor confirma la asignación y define el tiempo de concesión (*lease time*).

![Intercambio de mensajes DORA en DHCP](../assets/img/posts/fundamentos-redes/module-289-010.png)
_Diagrama del Proceso DORA._

![Cliente iniciando la secuencia DHCP en terminal](../assets/img/posts/fundamentos-redes/module-289-011.gif)
_Captura del Proceso en Linux._

### NAT (*Network Address Translation*)

Debido a que las direcciones privadas RFC 1918 no son enrutables en Internet, el router frontera utiliza **NAT** (habitualmente **PAT** o *Port Address Translation*) para traducir las múltiples IPs internas privadas de una red local a una única IP pública compartida hacia el exterior.

El router mantiene una **tabla de estados NAT** donde asocia la IP y puerto origen privado del equipo emisor con un puerto efímero de la IP pública:

| Dispositivo Interno | IP/Puerto Privado Origen | IP/Puerto Público Traducido | Servidor Destino en Internet |
| :--- | :--- | :--- | :--- |
| Portátil | `192.168.1.15:49200` | `203.0.113.50:51201` | `93.184.216.34:443` |
| Smartphone | `192.168.1.18:50140` | `203.0.113.50:51202` | `142.250.180.206:443` |

Cuando el servidor de Internet responde, el router consulta su tabla, localiza el puerto correspondiente y reenvía el paquete al dispositivo interno que lo originó.

### DNS (*Domain Name System*)

DNS actúa como la libreta telefónica de Internet, resolviendo nombres de dominio inteligibles para los humanos (como `www.ejemplo.com`) en direcciones IP numéricas comprensibles para los conmutadores y enrutadores.

#### Jerarquía y Proceso de Resolución
La estructura del nombre se lee de derecha a izquierda:
* **Root Server (`.`):** La cúspide de la jerarquía gestionada por los 13 grupos de servidores raíz mundiales.
* **TLD (*Top-Level Domain*):** Dominios de nivel superior como `.com`, `.org`, `.es`.
* **Dominio de Segundo Nivel:** El nombre registrado (`ejemplo`).
* **Subdominio / Host:** Recursos específicos (`www`, `mail`, `vpn`).

![Desglose de jerarquía DNS y FQDN](../assets/img/posts/fundamentos-redes/module-289-014.png)
_Jerarquía de un FQDN._

![Flujo de resolución de consultas DNS paso a paso](../assets/img/posts/fundamentos-redes/module-289-013.png)
_Proceso de Consulta Recursiva._

El cliente contacta a su **servidor DNS recursivo** local (proporcionado por el ISP o configurado como `1.1.1.1` / `8.8.8.8`). Este consulta secuencialmente a los Root Servers, luego a los servidores TLD correspondientes y finalmente al **servidor DNS autoritativo** del dominio para devolver la respuesta final al cliente.

## Arquitecturas Modernas de Red

La forma en que se distribuyen los roles de cómputo y almacenamiento determina la arquitectura de la red:

#### 1. Peer-to-Peer (P2P) vs. Cliente-Servidor
* **Cliente-Servidor:** Los clientes solicitan servicios y recursos centralizados en servidores dedicados. Simplifica la gestión, seguridad y respaldo, pero el servidor es un punto crítico.
* **Peer-to-Peer (P2P):** Cada nodo puede actuar simultáneamente como cliente y como servidor, compartiendo recursos directamente sin depender de un servidor central.

![Esquema de arquitectura Peer-to-Peer](../assets/img/posts/fundamentos-redes/module-289-019.png)
_Arquitectura P2P._

![Esquema tradicional de arquitectura Cliente-Servidor](../assets/img/posts/fundamentos-redes/module-289-018.png)
_Arquitectura Cliente-Servidor._

#### 2. Arquitecturas en la Nube (*Cloud*) y Redes Definidas por Software (*SDN*)
* **Arquitecturas Cloud e Híbridas:** Trasladan los recursos informáticos, bases de datos y almacenamiento a proveedores externos (AWS, Azure, GCP), conectándose a través de túneles VPN cifrados o enlaces dedicados directos.
* **SDN (*Software-Defined Networking*):** Desacopla el **plano de control** (el cerebro que decide cómo se enrutan los paquetes) del **plano de datos** (el hardware físico que conmuta los paquetes). Un controlador centralizado programa y gestiona las tablas de flujo de todos los switches de la red de manera dinámica y automatizada mediante código.

![Infraestructura de red en la Nube](../assets/img/posts/fundamentos-redes/module-289-016.png)
_Arquitectura Cloud._

![Separación de planos en Software-Defined Networking](../assets/img/posts/fundamentos-redes/module-289-015.png)
_Redes Definidas por Software (SDN)._

## Seguridad en Redes y Defensa en Profundidad

### Dispositivos de Filtrado: Cortafuegos (*Firewalls*)

Un firewall controla el tráfico entrante y saliente basándose en políticas de seguridad predeterminadas:

* **Stateless (Sin estado):** Examina cada paquete de forma aislada comparando cabeceras (IP origen, IP destino, puerto) sin recordar conexiones previas.
* **Stateful (Con estado):** Monitorea el ciclo de vida completo de cada conexión. Si un cliente interno inicia una petición web de salida, el firewall reconoce el tráfico de respuesta entrante como legítimo y lo permite automáticamente sin requerir reglas permisivas abiertas.
* **Next-Generation Firewalls (NGFW):** Inspeccionan hasta la Capa 7, descifran tráfico SSL/TLS, identifican aplicaciones independientemente del puerto utilizado e integran prevención de intrusiones (IPS) y antivirus de red.

![Reglas IPTables bloqueando tráfico ICMP](../assets/img/posts/fundamentos-redes/module-289-006.gif)
_Filtrado de paquetes con IPTables en Linux._

![Panel de configuración de firewall en entorno pfSense](../assets/img/posts/fundamentos-redes/module-289-024.gif)
_Configuración de reglas en pfSense._

### Seguridad en Redes Inalámbricas (Wi-Fi)

La transmisión por radiofrecuencia (estándares **IEEE 802.11**) es inherentemente accesible para cualquier antena situada en el radio de alcance, lo que exige mecanismos criptográficos sólidos:

1. **WEP (*Wired Equivalent Privacy*):** Totalmente obsoleto y roto debido a serias debilidades matemáticas en el algoritmo RC4 y vectores de inicialización (IV) repetitivos. Puede descifrarse en minutos.
2. **WPA / WPA2 (PSK):** Utiliza AES-CCMP. El modelo doméstico con clave precompartida (*Pre-Shared Key*) es vulnerable a capturas del *4-way handshake* y posteriores ataques de fuerza bruta o diccionario fuera de línea.
3. **WPA2 Enterprise / 802.1X:** Emplea servidores de autenticación dedicados (RADIUS) y protocolos EAP (como EAP-TLS) donde cada usuario tiene credenciales únicas o certificados digitales, impidiendo el descifrado pasivo de otros usuarios.
4. **WPA3:** Introduce **SAE** (*Simultaneous Authentication of Equals*), haciendo inmune el protocolo a los ataques clásicos de captura de handshake y forzando secreto perfecto hacia adelante (*Forward Secrecy*).

## Flujo Completo de un Paquete en la Práctica

Para unir todos los conceptos aprendidos, analicemos qué ocurre en la red desde el momento en que un usuario abre un navegador, escribe `https://www.ejemplo.com` y pulsa **Enter**:

```mermaid
sequenceDiagram
    autonumber
    actor Usuario
    participant Navegador as Host Local (Navegador)
    participant DNS as Servidor DNS
    participant Router as Router / Gateway (L3)
    participant Servidor as Servidor Web Destino

    Usuario->>Navegador: Introduce https://www.ejemplo.com
    Note over Navegador: Comprueba caché local (Browser y OS)
    Navegador->>DNS: Consulta UDP (Puerto 53) para resolver la IP
    DNS-->>Navegador: Respuesta: 93.184.216.34
    Note over Navegador: Comprueba tabla ARP para alcanzar el Gateway
    Navegador->>Router: Petición ARP ("¿Quién tiene la IP del Gateway?")
    Router-->>Navegador: Respuesta ARP con MAC física del Gateway
    Note over Navegador,Servidor: Handshake TCP (Capa de Transporte)
    Navegador->>Servidor: [SYN] (Puerto 443)
    Servidor-->>Navegador: [SYN, ACK]
    Navegador->>Servidor: [ACK]
    Note over Navegador,Servidor: Negociación TLS / Cifrado (Capa de Presentación)
    Navegador->>Servidor: Client Hello (TLS)
    Servidor-->>Navegador: Server Hello + Certificado Digital
    Note over Navegador,Servidor: Intercambio de claves y sesión segura
    Note over Navegador,Servidor: Tráfico de Aplicación (Capa 7)
    Navegador->>Servidor: Solicitud HTTP GET cifrada
    Servidor-->>Navegador: Respuesta HTTP 200 OK cifrada
    Note over Navegador: Renderiza el código HTML/CSS en pantalla
```

1. **Resolución de Nombres:** El navegador revisa su caché y la del sistema operativo. Al no encontrarla, emite una consulta DNS al resolver recursivo local para averiguar la dirección IP asociada a `www.ejemplo.com`.
2. **Determinación de Ruta y Búsqueda ARP:** El sistema compara la IP destino con su propia dirección y máscara de subred. Al determinar que es una IP fuera del segmento local, prepara el envío hacia el *Default Gateway*. Si no tiene su MAC en caché, emite una petición **ARP Request** y almacena la MAC del router.
3. **Encapsulación y Envío:** Los datos descienden por la pila encapsulándose en un segmento TCP (puerto destino 443, puerto origen dinámico), un paquete IP (IP destino remota, IP origen local) y una trama Ethernet (MAC destino del Gateway, MAC origen de la NIC local).
4. **Traducción NAT y Enrutamiento:** El router recibe la trama, comprueba el checksum, desencapsula hasta Capa 3, reemplaza la IP origen privada por su IP pública (NAT), actualiza el TTL del paquete IP y lo reenvía a través de la interfaz WAN hacia el ISP.
5. **Apretón de Manos TCP:** Se establece el *Three-Way Handshake* con el servidor web remoto (SYN → SYN-ACK → ACK).
6. **Negociación Criptográfica TLS:** Se verifica el certificado digital del servidor, se autentica la identidad del sitio y se negocian claves de sesión simétricas para cifrar la comunicación mediante HTTPS.
7. **Petición y Respuesta HTTP:** El cliente envía la solicitud `GET / HTTP/1.1`. El servidor web procesa la consulta y responde con el código `200 OK` junto con los datos de la página web.

## Fuentes y lecturas recomendadas

Estos documentos externos permiten ampliar los conceptos y consultar las especificaciones originales de los protocolos tratados:

- **Direccionamiento privado:** [RFC 1918: Address Allocation for Private Internets](https://www.rfc-editor.org/rfc/rfc1918.html). Define los rangos IPv4 privados; entre sus autores hay representantes de Cisco Systems.
- **TCP:** [RFC 9293: Transmission Control Protocol](https://www.rfc-editor.org/rfc/rfc9293.html). Describe el funcionamiento de TCP, sus cabeceras, estados y establecimiento de conexiones.
- **DHCP:** [RFC 2131: Dynamic Host Configuration Protocol](https://www.rfc-editor.org/rfc/rfc2131.html). Explica la asignación de direcciones y el intercambio de mensajes entre clientes y servidores DHCP.
- **DNS:** [RFC 1034: Domain Names — Concepts and Facilities](https://www.rfc-editor.org/rfc/rfc1034.html). Introduce la jerarquía de nombres, los servidores autoritativos y la resolución de consultas.
- **IPv6:** [RFC 8200: Internet Protocol, Version 6 (IPv6) Specification](https://www.rfc-editor.org/info/rfc8200). Especificación del protocolo IPv6 y sus cabeceras.

## Temas relacionados en Red2Blue

- [[Ciberseguridad/fundamentos/fundamentos-linux|Fundamentos de Linux]]
- [[Ciberseguridad/blue-team/introduccion-wazuh|Introducción a Wazuh]]
- [[Ciberseguridad/writeups/meow-hackthebox|Meow | Hack The Box]]
- [[Ciberseguridad/writeups/fawn-hackthebox|Fawn | Hack The Box]]
- [[Ciberseguridad/laboratorios/index|Laboratorios]]
