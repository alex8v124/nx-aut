# Plataforma Oficial NODUX NX-7 PHEV (Perú)

Sitio web oficial y cotizador interactivo de la **NODUX NX-7 PHEV (SUV Híbrida Enchufable y Auto-recargable)** desarrollado por **NODUX Motors**.

---

## 🚀 Cómo está armada la página

1. **Gama de 5 modelos:** NX-7 (SUV), TK-9 (pickup), LN-6 (sedán), UR-3 (urbano) y VR-1 (deportivo). Al elegir uno cambian el auto, los fondos, las cifras y el precio. Todo está en `models.js`. Solo la NX-7 usa datos del sitio; los demás son **de demostración**.
1. **Showroom (7 escenas):** el auto queda fijo en pantalla y el scroll o el dial cambian de escena: La NX-7, Autonomía, Motores, Modos, Seguridad, Espacio y Recarga.
2. **Color real:** entre 4 y 6 colores por modelo. El elegido se mantiene en toda la página y viaja en el formulario (campos `model` y `color`). Tocar el auto cambia el color; deslizarlo, el modelo.
3. **Míralo de cerca:** riel con los detalles de cada modelo (10 en la NX-7, 6 en los demás) colgados de canto; el que señalas gira hacia ti y se abre con su ficha.
4. **Fichas laterales:** sistema híbrido, regeneración, asistencias (ADAS), medidas y opciones de carga.
5. **Cotizador:** resumen con tu color y precio, más el formulario con validación. El envío es una **simulación**: falta conectarlo a un servidor en `app.js`.

Las escenas se editan en `SCENES` dentro de `app.js`; los modelos (`MODELS`) y sus detalles (`DETAILS`), en `models.js`. Las fotos de TK-9, LN-6, UR-3 y VR-1 derivan de Wikimedia Commons (CC BY-SA 4.0): sus créditos están en los legales de la página y deben mantenerse.

---

## 💻 Estructura del Proyecto

```
nx-aut/
├── logo.jpg          # Logotipo oficial de NODUX (Marca y Empresa desarrolladora)
├── assets/           # Fotos del vehículo y <modelo>-<color>.webp (autos recortados)
├── index.html        # Página web completa, semántica y responsiva
├── styles.css        # Escenas, colores de fondo ("mundos"), riel, fichas y formulario
├── models.js         # Datos de cada modelo: textos, cifras, precio y colores
├── app.js            # Color del auto, escenas por scroll, riel, fichas y cotizador
├── serve.js          # Servidor estático local en Node.js
└── README.md         # Documentación oficial
```

---

## 🏃‍♂️ Cómo Ejecutar Localmente

El servidor se encuentra activo en el puerto 3000:
- Abre en tu navegador: `http://localhost:3000`
- O abre directamente el archivo `index.html`.


