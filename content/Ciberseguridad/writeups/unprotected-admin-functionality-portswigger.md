---
title: "Unprotected admin functionality | PortSwigger"
date: 2026-11-05
description: "Writeup en español del laboratorio Unprotected admin functionality de PortSwigger: enumeración de robots.txt, acceso al panel administrativo y control de acceso roto."
categories: [writeups]
tags: [portswigger, web-security-academy, access-control, robots-txt, web, principiante]
aliases: ["posts/unprotected-admin-functionality-portswigger"]
---

## 1. Introducción y datos del laboratorio

En este laboratorio de PortSwigger vamos a localizar un panel administrativo y eliminar al usuario `carlos`. El recorrido es corto: revisamos `robots.txt`, encontramos la ruta del panel y accedemos directamente desde el navegador. Lo que conviene entender es por qué una función administrativa responde a un visitante sin permisos.

Trabajamos únicamente sobre la instancia que proporciona Web Security Academy. A diferencia de los writeups de [Meow]({% post_url 2026-11-01-meow-hackthebox %}) y [Fawn]({% post_url 2026-11-05-fawn-hackthebox %}), aquí el objetivo está dentro de una aplicación web: no necesitamos una shell ni buscar una flag en el sistema.

| Dato | Valor |
| --- | --- |
| Laboratorio | [Unprotected admin functionality](https://portswigger.net/web-security/access-control/lab-unprotected-admin-functionality) |
| Plataforma | PortSwigger, Web Security Academy |
| Área | Access control |
| Dificultad | Apprentice |

Las capturas son de [siunam](https://siunam321.github.io/ctf/portswigger-labs/Access-Control/ac-1/), con crédito junto a cada imagen; no corresponden a una sesión propia. El subdominio que aparece en ellas pertenece a esa instancia y debes sustituirlo por el de tu laboratorio.

## 2. Preparación

Abrimos la [página del laboratorio](https://portswigger.net/web-security/access-control/lab-unprotected-admin-functionality) y pulsamos **Access the lab**. Si la plataforma solicita iniciar sesión, utilizamos nuestra cuenta de PortSwigger. Esa cuenta permite lanzar el ejercicio; no nos convierte en administradores de la aplicación vulnerable.

La instancia se abre bajo un subdominio de `web-security-academy.net`. Podemos resolver este ejercicio desde el navegador, sin VPN, escaneos de puertos ni Burp Suite. Burp es opcional si queremos inspeccionar las peticiones HTTP.

Para comprobar el fallo, mantenemos la aplicación del laboratorio sin iniciar sesión como usuario de la tienda. Podemos usar una ventana privada y abrir allí la URL de la instancia.

## 3. Reconocimiento y enumeración

### Observar la aplicación

La página inicial muestra una tienda con productos y un enlace **My account**. En la captura no aparece un enlace al panel administrativo.

![Página inicial de la tienda del laboratorio Unprotected admin functionality, con productos y el enlace My account](../assets/img/posts/2026-11-05-unprotected-admin-functionality/01-inicio-laboratorio.png)
_Captura de [siunam: página inicial del laboratorio](https://siunam321.github.io/ctf/portswigger-labs/Access-Control/ac-1/)._

Que el menú no muestre una función no demuestra que el servidor impida utilizarla. Una ruta puede seguir respondiendo cuando la escribimos directamente en la barra de direcciones.

### Consultar robots.txt

Desde la raíz de nuestra instancia abrimos:

```text
/robots.txt
```

La solución oficial indica que este archivo revela la ubicación del panel. El writeup de siunam recoge el siguiente contenido:

```text
User-agent: *
Disallow: /administrator-panel
```

Cada línea tiene una función:

| Directiva | Significado |
| --- | --- |
| `User-agent: *` | El grupo de reglas se dirige a todos los rastreadores que lo respeten. |
| `Disallow: /administrator-panel` | Solicita que esos rastreadores no rastreen la ruta indicada. |

`robots.txt` publica instrucciones para rastreadores. El navegador no necesita obedecerlas para solicitar una página y el servidor no las utiliza como comprobación de permisos. Además, una regla `Disallow` no garantiza que la URL nunca aparezca en los resultados de un buscador.

En este caso obtenemos una ruta concreta para comprobar: `/administrator-panel`. Todavía falta verificar si está protegida.

## 4. Acceso inicial

### Abrir la ruta administrativa

En la misma instancia sustituimos `/robots.txt` por:

```text
/administrator-panel
```

La ruta es relativa al dominio del laboratorio. No hay que abrirla en `portswigger.net` ni reutilizar el subdominio de las capturas.

El panel permite ver los usuarios `carlos` y `wiener`, cada uno con un enlace **Delete**:

![Panel administrator-panel con los usuarios carlos y wiener y sus enlaces Delete; el laboratorio sigue sin resolver](../assets/img/posts/2026-11-05-unprotected-admin-functionality/02-panel-administracion.png)
_Captura de [siunam: panel administrativo accesible](https://siunam321.github.io/ctf/portswigger-labs/Access-Control/ac-1/)._

La solución del laboratorio no requiere credenciales de administrador. Al repetir el paso sin una sesión de la tienda, podemos comprobar que la función administrativa queda expuesta a un visitante anónimo.

Conviene separar dos conceptos:

- La autenticación comprueba quién es el usuario, por ejemplo mediante una sesión iniciada con credenciales.
- La autorización comprueba si ese usuario puede realizar una acción concreta, como eliminar una cuenta.

Una aplicación debe comprobar los permisos en el servidor. Ocultar un enlace en la interfaz deja abierta la posibilidad de solicitar su destino directamente.

## 5. Escalada de privilegios

Aquí accedemos a una función reservada a administradores desde el contexto de un visitante. Es un fallo de control de acceso vertical: una función de mayor privilegio queda disponible para quien no debería poder utilizarla.

No cambiamos el rol de una cuenta ni obtenemos una sesión administrativa. Tampoco hay una escalada local hacia `root`; el alcance de la prueba es la función de gestión de usuarios de la aplicación web.

## 6. Obtención del objetivo

### Eliminar únicamente a carlos

En el panel pulsamos **Delete** junto a `carlos`. Es una acción destructiva dentro del laboratorio autorizado; no necesitamos eliminar otras cuentas para demostrar el fallo.

La captura de referencia muestra el resultado:

![Panel después de eliminar a carlos, con User deleted successfully, solo wiener en la lista y el estado Solved](../assets/img/posts/2026-11-05-unprotected-admin-functionality/03-laboratorio-resuelto.png)
_Captura de [siunam: eliminación de carlos y confirmación del laboratorio](https://siunam321.github.io/ctf/portswigger-labs/Access-Control/ac-1/)._

Aparece el mensaje `User deleted successfully!`, `carlos` desaparece de la lista y la cabecera cambia a **Solved**, con el aviso `Congratulations, you solved the lab!`.

Al repetir el ejercicio, comprobamos esos cambios en nuestra instancia. Ver un panel o un botón de borrado solo demuestra que la interfaz está expuesta; la eliminación y la confirmación del laboratorio muestran que la acción también se permite.

No hace falta adivinar un endpoint de borrado ni construir una petición manual. El propio panel proporciona el enlace para completar el objetivo.

## 7. Qué permitió el acceso y cómo corregirlo

El recorrido tiene dos hallazgos relacionados:

| Hallazgo | Qué aporta |
| --- | --- |
| `robots.txt` publica `/administrator-panel` | Facilita descubrir la ruta administrativa. |
| El panel y la acción de borrado carecen de un control de acceso efectivo | Permiten consultar usuarios y eliminar a `carlos` sin privilegios administrativos. |

Quitar la ruta de `robots.txt` reduciría esa pista, pero el panel seguiría siendo vulnerable si acepta solicitudes sin autorización. La corrección debe aplicarse tanto a la página como a la operación que modifica las cuentas.

Para evitar este comportamiento:

- Exigir autenticación para las funciones administrativas y verificar los permisos en cada petición, incluida la de borrado.
- Aplicar una política de denegación por defecto: permitir la acción solo cuando una regla explícita la autorice.
- Centralizar las comprobaciones de acceso para que una ruta nueva no quede fuera de la política.
- Añadir pruebas con visitantes anónimos y usuarios sin privilegios que soliciten directamente el panel y la operación de eliminación.
- Registrar las operaciones administrativas para poder revisar quién las ejecuta y sobre qué cuentas.

En una aplicación web con sesiones también corresponde proteger las acciones de cambio de estado frente a CSRF y evitar que un simple `GET` modifique datos. Esa protección cubre otro riesgo y debe acompañar a la autorización del usuario.

La evidencia de este laboratorio permite demostrar el borrado no autorizado de una cuenta. No demuestra ejecución de comandos ni acceso al sistema operativo del servidor.

## 8. Qué aprendimos

`robots.txt` nos proporciona una ruta y la visita directa permite comprobar su protección. Después, el borrado de `carlos` confirma que el fallo alcanza una operación administrativa, además de la vista del panel.

- Las instrucciones para rastreadores son públicas y no restringen el acceso de los usuarios.
- Una función que no aparece en el menú puede seguir disponible mediante su URL.
- Los permisos deben comprobarse en el servidor para cada operación; proteger solo la pantalla no cubre sus endpoints.
- El alcance del hallazgo se justifica con lo que podemos comprobar: aquí, acceso al panel y eliminación de un usuario.

## 9. Referencias


- [PortSwigger: control de acceso y escalada de privilegios](https://portswigger.net/web-security/access-control).

- [RFC 9309: Robots Exclusion Protocol](https://www.rfc-editor.org/rfc/rfc9309).
- [OWASP: Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html).
- [OWASP: Cross-Site Request Forgery Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html).

## Temas relacionados en Red2Blue

- [Fundamentos de Redes para Ciberseguridad](https://github.com/purpesec/red2blue-learning/blob/main/estudio/fundamentos/fundamentos-de-redes.md)
- [Laboratorios](https://github.com/purpesec/red2blue-learning/blob/main/estudio/laboratorios/README.md)
