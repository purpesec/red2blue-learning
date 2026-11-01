---
title: Laboratorios
icon: fas fa-flask
order: 4
permalink: /laboratorios/
---

Entornos de práctica y proyectos propios de ciberseguridad: cómo montarlos, qué probar y cómo comprobar los resultados.

{% assign laboratorios = site.posts | where_exp: 'post', 'post.categories contains "laboratorios"' %}
{% if laboratorios.size > 0 %}
{% for post in laboratorios %}
## [{{ post.title }}]({{ post.url | relative_url }})

{% if post.description %}{{ post.description }}{% endif %}

{% endfor %}
{% else %}
Todavía no hay laboratorios publicados.
{% endif %}
