---
title: "Ejemplo: Mi primer writeup: máquina Linux de HackTheBox"
published: 2026-10-31T12:00:00+01:00
draft: false
description: "Plantilla de writeup: enumeración, explotación y escalada de privilegios"
tags: ["Writeups", "hackthebox", "linux", "writeup"]
---

> **Ejemplo editorial pendiente de revisión.** Este texto procede de la plantilla anterior; no documenta una experiencia personal ni resultados verificados.


Este es el primer writeup de ejemplo del blog. Estructura ilustrativa para para documentar una máquina:

## Reconocimiento

Empiezo con un escaneo de puertos:

```bash
nmap -sC -sV -oN recon.txt 10.10.10.10
```

## Enumeración

Encontré un servicio web en el puerto 80 con un panel de login vulnerable a inyección SQL.

## Explotación

Obtuve una reverse shell:

```bash
nc -lvnp 4444
```

## Escalada de privilegios

```bash
sudo -l
```

Un binario permite ejecutarse sin contraseña y, usando GTFOBins, escalé a root.

## Banderas

- **User flag:** `HTB{...}`
- **Root flag:** `HTB{...}`

> Recuerda: solo publicar writeups de máquinas retired.
