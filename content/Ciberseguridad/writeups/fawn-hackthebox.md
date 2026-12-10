---
title: "Fawn | Hack The Box"
date: 2026-11-05
description: "Writeup de Fawn de Hack The Box Starting Point en español: conexión VPN, reconocimiento y acceso anónimo a FTP para leer la flag."
categories: [writeups]
tags: [htb, starting-point, ftp, nmap, principiante, linux]
aliases: ["posts/fawn-hackthebox"]
---

## 1. Introducción y datos de la máquina

Fawn es una máquina de Starting Point de Hack The Box centrada en un servicio FTP. El objetivo se encuentra en un archivo accesible mediante una sesión anónima, sin necesidad de obtener una shell ni escalar privilegios.

El recorrido se realiza en un laboratorio autorizado. La IP de esta sesión es `10.129.1.14`; en otra instancia puede cambiar. El valor de la flag se mantiene oculto.

| Dato | Valor |
| --- | --- |
| Máquina | Fawn |
| Plataforma | Hack The Box, Starting Point, Tier 0 |
| Sistema operativo | Linux |
| IP de esta sesión | `10.129.1.14` |
| Servicio observado | FTP, banner `vsFTPd 3.0.3` |
| Temas | VPN, reconocimiento, FTP y acceso anónimo |

## 2. Preparación

La máquina debe estar iniciada y el equipo de trabajo debe tener acceso a la red de HTB. En esta sesión se utiliza OpenVPN con el archivo de configuración de Starting Point:

```sh
sudo openvpn starting_points_us-starting-point-1-dhcp.ovpn
```

![Inicio de OpenVPN con el archivo de configuración de Starting Point](../assets/img/posts/2026-11-05-fawn/01-conexion-openvpn.png)

El archivo `.ovpn` contiene los parámetros de conexión de la VPN. Su nombre puede ser distinto para cada usuario y región. La salida muestra advertencias sobre opciones obsoletas y compresión, pero también confirma que se establece la conexión TCP y se verifican certificados. Al final aparece:

```text
Initialization Sequence Completed
```

![OpenVPN completa la inicialización del túnel y configura las rutas del laboratorio](../assets/img/posts/2026-11-05-fawn/02-vpn-inicializada.png)

Ese mensaje indica que OpenVPN completa la inicialización del túnel. También se observa la interfaz `tun0` y la instalación de rutas hacia las redes del laboratorio. El proceso de OpenVPN debe permanecer activo mientras se utiliza esa conexión.

## 3. Reconocimiento y enumeración

### Comprobar la conectividad

Desde otra terminal se comprueba si la máquina responde:

```sh
ping 10.129.1.14
```

La respuesta registrada es:

```text
64 bytes from 10.129.1.14: icmp_seq=1 ttl=63 time=112 ms
```

![Fawn responde al ping en 10.129.1.14, con un paquete enviado y otro recibido](../assets/img/posts/2026-11-05-fawn/03-ping-fawn.png)

Se recibe una respuesta ICMP y la prueba termina con un paquete transmitido y otro recibido. Esto confirma conectividad en ese momento, pero no identifica los servicios disponibles. Una máquina que no responda a `ping` tampoco tiene por qué estar apagada: puede filtrar ICMP.

### Identificar servicios

Las capturas de esta sesión no incluyen un escaneo de puertos. La conexión posterior confirma que hay un servicio FTP accesible, pero no permite concluir que sea el único servicio abierto.

Como paso adicional de enumeración, un escaneo de servicios autorizado puede realizarse con:

```sh
nmap -sV -p- 10.129.1.14
```

La opción `-p-` examina los puertos TCP del 1 al 65535 y `-sV` intenta identificar los servicios y sus versiones. Este comando se propone como comprobación adicional; no forma parte de las capturas.

### Qué es FTP

FTP permite listar y transferir archivos entre un cliente y un servidor. La conexión de control utiliza habitualmente el puerto `21/tcp`; las listas y los archivos viajan por conexiones de datos separadas. FTP clásico no cifra por sí solo las credenciales ni los archivos durante el transporte.

Un servidor puede habilitar el usuario `anonymous` para compartir archivos sin identificar a cada visitante. Esa función puede ser intencional para contenido público. El problema aparece cuando el acceso anónimo alcanza archivos que no deberían estar disponibles para cualquiera que llegue al servicio.

## 4. Acceso inicial

### Conectar al servicio

La sesión utiliza el cliente FTP desde Kali:

```sh
ftp 10.129.1.14
```

El servidor responde:

```text
Connected to 10.129.1.14.
220 (vsFTPd 3.0.3)
```

El código `220` indica que el servicio está preparado para recibir comandos. El banner anuncia `vsFTPd 3.0.3`, aunque un banner por sí solo no garantiza que la versión declarada sea exacta. En este recorrido no se necesita explotar una vulnerabilidad asociada a esa versión.

### Probar el acceso anónimo

En la solicitud de usuario se introduce `anonymous`. El servidor solicita una contraseña y después acepta la sesión:

```text
Name (10.129.1.14:tony): anonymous
331 Please specify the password.
Password:
230 Login successful.
```

![Conexión FTP a Fawn con el usuario anonymous y respuesta 230 Login successful](../assets/img/posts/2026-11-05-fawn/04-ftp-anonymous.png)

El campo de contraseña aparece oculto en la captura, por lo que no permite determinar qué se introduce. En vsftpd, la aceptación de una contraseña vacía o la comprobación de su formato depende de la configuración del acceso anónimo. El código `230` confirma el inicio de sesión FTP; no indica que se haya obtenido una terminal del sistema.

## 5. Escalada de privilegios

No se realiza una escalada de privilegios. La sesión anónima permite acceder al archivo buscado directamente a través de FTP; las capturas no muestran una shell ni una cuenta administrativa.

## 6. Obtención del objetivo

### Listar y leer la flag

En el prompt `ftp>` se solicita el contenido del directorio actual:

```text
ftp> ls
```

Entre las respuestas aparece:

```text
229 Entering Extended Passive Mode (|||38754|)
150 Here comes the directory listing.
-rw-r--r--    1 0        0              32 Jun 04  2021 flag.txt
226 Directory send OK.
```

El servidor indica que usa modo pasivo extendido y anuncia el puerto `38754` para esa conexión de datos. Ese número puede cambiar en otra transferencia. La respuesta `226` confirma que termina el envío del listado. El archivo `flag.txt` aparece con un tamaño de 32 bytes; el listado por sí solo no muestra su contenido.

En el cliente de esta sesión se ejecuta:

```text
ftp> less flag.txt
```

![Listado FTP con flag.txt y lectura mediante less, con el valor de la flag oculto](../assets/img/posts/2026-11-05-fawn/05-flag-oculta.png)

El contenido aparece en la terminal y la flag queda oculta en la captura. `less` en este caso es una función del cliente FTP para consultar el archivo remoto, no una shell en Fawn. Su disponibilidad depende del cliente. Como alternativa habitual, el comando `get` descarga el archivo al directorio local de trabajo:

```text
ftp> get flag.txt
ftp> bye
```

Después, desde la terminal local, se puede leer la copia con `cat flag.txt`. La descarga con `get` es una alternativa a la lectura con `less`; no aparece ejecutada en las capturas. Las capturas tampoco incluyen la confirmación de entrega de la flag en HTB.

## 7. Qué permitió el acceso y cómo corregirlo

El servidor acepta una sesión anónima y permite leer `flag.txt` desde ella. La evidencia confirma el acceso al archivo; no muestra la configuración interna del servicio ni demuestra qué otros archivos o permisos están disponibles.

Para reducir este tipo de exposición:

- Deshabilitar el acceso anónimo cuando no sea necesario y exigir cuentas individuales para archivos privados.
- Si se necesita contenido público, separar ese contenido de los archivos sensibles y limitar los permisos de la cuenta anónima.
- Restringir el acceso de red al servicio y revisar periódicamente los archivos publicados y los registros de acceso.
- Utilizar un protocolo cifrado, como SFTP, cuando sea necesario proteger credenciales y datos en tránsito.

El cifrado protege la comunicación, pero no impide por sí solo que una cuenta autorizada lea archivos expuestos por permisos demasiado amplios. El control de acceso y la protección del transporte deben revisarse por separado.

## 8. Qué aprendimos

La VPN proporciona la ruta al laboratorio y `ping` confirma que Fawn responde durante la prueba. El banner identifica un servicio FTP, y la prueba con `anonymous` demuestra que ese servicio permite iniciar sesión y leer la flag.

- Una respuesta ICMP no enumera los puertos abiertos; un escaneo y una conexión al servicio responden preguntas distintas.
- Un banner aporta una pista sobre el software, pero la versión declarada no demuestra por sí sola una vulnerabilidad.
- Una sesión FTP permite operaciones sobre archivos, pero no equivale a una shell del sistema.
- El acceso anónimo puede ser legítimo para archivos públicos; hay exposición cuando alcanza información que debería permanecer privada.

## 9. Referencias

- [Manual de OpenVPN 2.7](https://build.openvpn.net/man/openvpn-2.7/openvpn.8.html).
- [Manual de ping](https://man7.org/linux/man-pages/man8/ping.8.html).
- [Manual de configuración de vsftpd](https://security.appspot.com/vsftpd/vsftpd_conf.html).
- [Manual del cliente FTP de NetBSD: comandos less y get](https://man.netbsd.org/ftp.1).
- [RFC 959: especificación de FTP](https://www.rfc-editor.org/rfc/rfc959).
- [RFC 2428: FTP y modo pasivo extendido](https://www.rfc-editor.org/rfc/rfc2428).
- [Manual de Nmap: detección de servicios y versiones](https://nmap.org/book/man-version-detection.html).

## Temas relacionados en Red2Blue

- [Fundamentos de Redes para Ciberseguridad](https://github.com/purpesec/red2blue-learning/blob/main/estudio/fundamentos/fundamentos-de-redes.md)
- [[Ciberseguridad/writeups/meow-hackthebox|Meow | Hack The Box]]
- [[Ciberseguridad/writeups/anonymous-tryhackme|Anonymous | TryHackMe]]
