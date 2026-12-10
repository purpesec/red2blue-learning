---
title: "Wazuh | TryHackMe"
date: 2026-12-10
description: "Solución corta de la sala Wazuh de TryHackMe: agentes, alertas históricas, logs, API y reportes."
categories: [writeups]
tags: [thm, wazuh, blue-team, siem]
aliases: ["posts/wazuh-tryhackme"]
---

## 1. Introducción y datos del laboratorio

En esta sala usamos Wazuh para revisar agentes, filtrar alertas y generar un reporte. TryHackMe advierte que el laboratorio utiliza una versión antigua, así que los menús y la versión esperada pueden diferir de una instalación actual.

| Dato | Valor |
| --- | --- |
| Sala | [Wazuh](https://tryhackme.com/room/wazuhct) |
| Plataforma | TryHackMe |
| Enfoque | Blue Team · monitorización de endpoints |

Las respuestas se contrastaron con los writeups de [Toumo](https://medium.com/@laupeiip/tryhackme-wazuh-write-up-7500b220a09d), [Jasper Alblas](https://www.jalblas.com/blog/tryhackme-wazuh-walkthrough-soc-level-1/) e [Invent Your Shit](https://inventyourshit.com/tryhackme-wazuh/).

## 2. Preparación

Inicia la instancia de la tarea 2 y abre la URL que te asigna TryHackMe. Si aparece `Kibana Server is not ready yet`, espera unos minutos y vuelve a cargar. Usa las credenciales de la sala y selecciona **Global Tenant**.

## 3. Reconocimiento y enumeración

Abre **Wazuh → Agents**. El panel lista **2** agentes y ambos están **disconnected**, tal como anticipa la sala. Puedes comparar la vista con la [captura de agentes de Jasper Alblas](https://www.jalblas.com/blog/tryhackme-wazuh-walkthrough-soc-level-1/#how-many-agents-does-this-wazuh-management-server-manage).

Entra en `AGENT-001` y abre **Security events**. Amplía el rango para incluir el **11 de marzo de 2022**. El contador esperado es **196**.

![Vista de Security events de Wazuh con el contador de alertas. Imagen de Invent Your Shit.](https://inventyourshit.com/wp-content/uploads/2023/10/Pasted-image-20230526062544-1024x410.png)

## 4. Revisión de políticas y registros

Para las tareas 5 y 6 basta con abrir **Modules → Policy Management** y **Management → Rules**, respectivamente. En Windows, **Sysmon** registra eventos que puedes consultar en **Event Viewer**. En Linux, la sala usa **auditd** para auditar la ejecución de comandos.

## 5. Consulta de la API

En **Wazuh → Tools → API Console**, ejecuta `GET /manager/info` y busca el campo de versión. La respuesta histórica que espera la sala es **`v4.2.5`**; el valor que muestra tu instancia puede ser distinto si fue actualizada.

## 6. Obtención del objetivo

En **Modules → Security Events**, selecciona un rango con alertas y pulsa **Generate report**. Descarga el PDF desde **Management → Reporting**. Entre los agentes, **`agent-001`** encabeza el recuento.

![Reporte de alertas de Wazuh por agente. Imagen de Toumo.](https://miro.medium.com/v2/resize:fit:1100/1*MlgMxRqZC2kCTziOFycryQ.png)

Para la última tarea, entra en **Settings → Sample Data**, importa los conjuntos de muestra y revisa el panel con un rango de al menos siete días.

### Respuestas

| Tarea | Respuestas en orden |
| --- | --- |
| 1 · Introducción | `2015`, `Agent`, `Manager` |
| 2 · Despliegue | Iniciar sesión; sin respuesta escrita |
| 3 · Agentes | `2`, `disconnected` |
| 4 · Alertas | `196` |
| 5–6 · Políticas e inicios de sesión | Abrir los módulos indicados; sin respuesta escrita |
| 7 · Logs de Windows | `Sysmon`, `Event Viewer` |
| 8 · Logs de Linux | `/var/ossec/ruleset/rules` |
| 9 · Auditoría en Linux | `auditd`, `/etc/audit/rules.d/audit.rules` |
| 10 · API | `curl`, `GET`, `PUT`, `v4.2.5` |
| 11 · Reportes | `agent-001` |
| 12 · Datos de muestra | Importar y explorar; sin respuesta escrita |

## 7. Qué aprendimos

Un agente desconectado todavía puede tener alertas históricas. Si el panel aparece vacío, revisa el rango de fechas antes de concluir que no hay eventos.

## 8. Referencias

- [Wazuh: documentación de la API](https://documentation.wazuh.com/current/user-manual/api/reference.html)
- [Microsoft Sysinternals: Sysmon](https://learn.microsoft.com/en-us/sysinternals/downloads/sysmon)

## Temas relacionados en Red2Blue

- [Introducción a Wazuh](https://github.com/purpesec/red2blue-learning/blob/main/estudio/blue-team/introduccion-wazuh.md)
