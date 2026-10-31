---
title: "Ejemplo: Writeup de una máquina Linux de HackTheBox"
date: 2026-10-31 12:00:00 +0100
description: "Plantilla de writeup: enumeración, explotación y escalada de privilegios"
categories: [writeups]
tags: ["hackthebox","linux","writeup"]
redirect_from:
  - /writeups/primer-writeup-hackthebox/
---

> **Ejemplo editorial pendiente de revisión.** Este texto procede de la plantilla anterior; no documenta una experiencia personal ni resultados verificados. Las frases en primera persona son parte del ejemplo y los datos técnicos deben revisarse antes de usarlos.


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
