/**
 * NODUX - Gama de modelos
 * La NX-7 usa los datos del sitio. TK-9, LN-6, UR-3 y VR-1 son modelos de
 * DEMOSTRACIÓN: nombres, precios y cifras son inventados y los modelos 3D tienen créditos en el pie legal.
 *
 * Imágenes: assets/<id>-<color>.webp (respaldo y miniaturas) y assets/<id>.glb (3D, ver car3d.js).
 */
const PAINTS = {
  azul: ['Azul Alba', '#4d739f'], blanco: ['Blanco Perlado', '#eef0f1'], arena: ['Arena Metálico', '#cbb496'],
  gris: ['Gris Intenso', '#686d74'], olivo: ['Verde Olivo', '#5c6850'], rojo: ['Rojo Metálico', '#ac1e24'],
  naranja: ['Naranja Cobre', '#ee7a1c'], amarillo: ['Amarillo Sol', '#f5c814'], menta: ['Verde Menta', '#76cdb4'],
  celeste: ['Celeste Eléctrico', '#3f9fe6'], grafito: ['Grafito', '#3e4248']
};

const MODELS = [
  {
    id: 'nx7', name: 'NX-7', type: 'SUV', title: 'NX-7 Híbrida', intro: 'SUV enchufable y auto-recargable, para la ciudad y la familia.',
    price: 28990, colors: ['azul', 'blanco', 'arena', 'gris', 'olivo', 'rojo'], worlds: ['ink', 'amber'], hybrid: true, port: [968, 158], fit: 1,
    range: ['1,040', 'Mil kilómetros antes de pensar en parar.', 'Hasta 1,040 km de autonomía combinada (NEDC) o 1,130 km (CLTC). La real depende de cómo y por dónde manejes.'],
    power: ['1+1', 'Dos motores, una batería.', 'En la ciudad manejas en modo eléctrico. En carretera, el sistema híbrido decide por ti.'],
    layers: [['1.5L Turbo', 'Motor a gasolina'], ['Eléctrico', 'Motor síncrono'], ['20.5 kWh', 'Quantum Battery']],
    adas: ['+10', 'Más de 10 asistencias activas de NODUX Intelligent Driving, 6 airbags y carrocería de acero de ultra alta resistencia.'],
    space: ['Cabe el viaje completo.', 'Cinco plazas y una maletera que crece cuando abates la segunda fila.', ['Asientos arriba', '532', 'litros'], ['Asientos abatidos', '1,690', 'litros']],
    size: ['4,695 mm', '1,885 mm', '1,755 mm', '2,750 mm'], seats: 5, wheels: '18”, aleación bitono', battery: 20.5
  },
  {
    id: 'tk9', name: 'TK-9', type: 'Pickup', title: 'TK-9 Pickup', intro: 'Doble cabina híbrida para el trabajo pesado y la ruta sin asfalto.',
    price: 36990, colors: ['naranja', 'blanco', 'gris', 'olivo'], worlds: ['forest', 'amber'], hybrid: true, port: [915, 155], fit: 1,
    range: ['920', 'De la obra a la sierra, sin escalas.', 'Hasta 920 km de autonomía combinada, incluso con carga en la tolva.'],
    power: ['4x4', 'Fuerza en las cuatro ruedas.', 'El motor turbo mueve la carretera; el eléctrico empuja desde cero cuando el terreno se complica.'],
    layers: [['2.0L Turbo', 'Motor a gasolina'], ['Eléctrico', 'Eje posterior'], ['27 kWh', 'Quantum Battery']],
    adas: ['+10', 'Más de 10 asistencias activas, con control de descenso y cámara 360° para maniobrar en espacios difíciles.'],
    space: ['Carga lo que haga falta.', 'La tolva resiste el trabajo diario y el enganche lleva remolque, lancha o casa rodante.', ['En la tolva', '1,050', 'kg'], ['Con remolque', '3,500', 'kg']],
    size: ['5,370 mm', '1,918 mm', '1,884 mm', '3,270 mm'], seats: 5, wheels: '18”, todo terreno', battery: 27
  },
  {
    id: 'ln6', name: 'LN-6', type: 'Sedán', title: 'LN-6 Eléctrico', intro: 'Sedán 100% eléctrico con una silueta que corta el viento.',
    price: 33490, colors: ['rojo', 'blanco', 'gris', 'azul'], worlds: ['paper', 'ink'], hybrid: false, port: [960, 217], fit: 1,
    range: ['610', 'El viento juega a tu favor.', 'Hasta 610 km con una sola carga gracias a su perfil aerodinámico.'],
    power: ['AWD', 'Un motor en cada eje.', 'Dos motores eléctricos reparten la fuerza al instante, sin una gota de gasolina.'],
    layers: [['Eléctrico', 'Eje delantero'], ['Eléctrico', 'Eje posterior'], ['77 kWh', 'Quantum Battery']],
    adas: ['+12', 'Más de 12 asistencias activas, con centrado de carril y crucero adaptativo para viajes largos.'],
    space: ['Silencio para cinco.', 'Piso plano, asientos amplios y una maletera más profunda de lo que parece.', ['Asientos arriba', '401', 'litros'], ['Asientos abatidos', '1,020', 'litros']],
    size: ['4,855 mm', '1,880 mm', '1,495 mm', '2,950 mm'], seats: 5, wheels: '18”, aerodinámicos', battery: 77
  },
  {
    id: 'ur3', name: 'UR-3', type: 'Urbano', title: 'UR-3 Urbano', intro: 'Eléctrico compacto: cabe donde los demás siguen dando vueltas.',
    price: 18990, colors: ['amarillo', 'menta', 'blanco', 'rojo'], worlds: ['mint', 'paper'], hybrid: false, port: [885, 217], fit: 0.84,
    range: ['400', 'Una semana de ciudad por carga.', 'Hasta 400 km de autonomía. Para el ida y vuelta diario, lo enchufas el domingo y listo.'],
    power: ['EV', 'Todo lo que necesita. Nada más.', 'Un motor eléctrico ágil y una batería ligera, montada en el piso para que se sienta firme.'],
    layers: [null, ['Eléctrico', 'Motor delantero'], ['52 kWh', 'Quantum Battery']],
    adas: ['+8', 'Más de 8 asistencias activas, con frenado autónomo y detección de peatones para el tráfico de la ciudad.'],
    space: ['Chico por fuera.', 'Cuatro plazas cómodas y espacio de sobra para las compras.', ['Asientos arriba', '326', 'litros'], ['Asientos abatidos', '1,106', 'litros']],
    size: ['3,922 mm', '1,774 mm', '1,498 mm', '2,540 mm'], seats: 4, wheels: '18”, diamantados', battery: 52
  },
  {
    id: 'vr1', name: 'VR-1', type: 'Deportivo', title: 'VR-1 Deportivo', intro: 'Híbrido de alto rendimiento. Dos asientos y ninguna excusa.',
    price: 89900, colors: ['celeste', 'naranja', 'amarillo', 'grafito'], worlds: ['amber', 'ink'], hybrid: true, port: [955, 225], fit: 0.97,
    range: ['3.0', 'De 0 a 100 antes de terminar esta frase.', 'Tres segundos. El motor eléctrico responde primero y el V6 hace el resto.', 's'],
    power: ['V6', 'Un V6 con refuerzo eléctrico.', 'El eléctrico llena cada cambio de marcha para que el empuje nunca se corte.'],
    layers: [['3.0L V6', 'Biturbo central'], ['Eléctrico', 'Flujo axial'], ['7.4 kWh', 'Quantum Battery']],
    adas: ['+8', 'Más de 8 asistencias activas, con frenos carbocerámicos y chasis de fibra de carbono.'],
    space: ['Lo justo para escaparse.', 'Dos plazas, maletera delantera y un espacio extra detrás de los asientos.', ['Adelante', '150', 'litros'], ['En total', '310', 'litros']],
    size: ['4,539 mm', '1,913 mm', '1,193 mm', '2,640 mm'], seats: 2, wheels: '19” y 20”, forjados', battery: 7.4
  }
];

// Riel "de cerca": imágenes de detalle de cada modelo, hechas con sus modelos 3D (la cabina de la NX-7 usa fotos del sitio). `at` mueve el encuadre horizontal.
const DETAILS = {
  nx7: [
    { img: 'nx7-frontal.webp', name: 'Frontal', title: 'Una mirada que se reconoce', text: 'Parrilla de gran tamaño y faros LED afilados.' },
    { img: 'nx7-aros.webp', name: 'Aros', title: 'Aros de 18 pulgadas', text: 'Aleación de aluminio bitono con acabado diamantado.' },
    { img: 'nx7-posterior.webp', name: 'Posterior', title: 'Luces que esculpen', text: 'Luces traseras LED esculturales y rieles de techo en high gloss.' },
    { img: 'nodux_vehicle_2.jpg', name: 'Techo', title: 'Techo panorámico', text: 'Cristal con accionamiento eléctrico que llena la cabina de luz.', list: ['Vidrios laminados de doble capa acústica'] },
    { img: 'nx7-maletera.webp', name: 'Maletera', title: 'De 532 a 1,690 litros', text: 'La segunda fila tiene 17 puntos de reclinación y se abate hasta quedar en piso plano.', list: ['Apertura eléctrica de maletera'] },
    { img: 'nx7-volante.webp', name: 'Volante', title: 'Volante sport', text: 'Dos radios, acentos Rose Gold y un clúster digital Full HD de 8.8” detrás.', list: ['Smart Key con acceso por proximidad', 'Botón Push Start y arranque remoto'] },
    { img: 'nx7-pantalla.webp', name: 'Pantalla', title: '15.6 pulgadas Full HD', text: 'La pantalla más grande de su segmento controla todo el auto.', list: ['Android Auto™ y Apple CarPlay®', 'Waze y Google Maps', 'Audio de alta fidelidad'] },
    { img: 'nodux_vehicle_7.jpg', name: 'Acabados', title: 'Ecocuero y tipo madera', text: 'Tapiz completo en ecocuero de alta suavidad con apliques decorativos.' },
    { img: 'nx7-cabina.webp', name: 'Cabina', title: 'Todos viajan cómodos', text: 'Climatizador digital automático eficiente en todas las plazas.', list: ['Conductor: ajuste eléctrico de 6 posiciones', 'Copiloto: regulación de 4 posiciones'], at: '22%' },
    { img: 'nx7-carga.webp', name: 'Carga', title: 'Puerto de carga', text: 'Conéctala en casa, en el trabajo o en un cargador de pared.', list: ['Cable portátil de serie'] }
  ],
  tk9: [
    { img: 'tk9-faro.webp', name: 'Faros', title: 'Ve antes de llegar', text: 'Faros grandes y altos que abren el camino cuando se acaba el alumbrado.' },
    { img: 'tk9-aro.webp', name: 'Aros', title: 'Hechos para la trocha', text: 'Aros de 18 pulgadas con llantas todo terreno de taco profundo.' },
    { img: 'tk9-parrilla.webp', name: 'Parrilla', title: 'Da la cara', text: 'Parrilla negra de una pieza y parachoques recortado para subir pendientes sin rozar.' },
    { img: 'tk9-tolva.webp', name: 'Tolva', title: '1,050 kg a la espalda', text: 'Caja amplia y profunda para herramientas, materiales o el equipo del fin de semana.', list: ['Remolca hasta 3,500 kg'] },
    { img: 'tk9-altura.webp', name: 'Altura', title: 'Lejos de las piedras', text: 'Carrocería elevada y estribos laterales para subir sin esfuerzo.', list: ['Cámara 360°', 'Control de descenso'] },
    { img: 'tk9-posterior.webp', name: 'Posterior', title: 'Siempre a la vista', text: 'Luces traseras verticales, lejos del barro, y parachoques con peldaño.' }
  ],
  ln6: [
    { img: 'ln6-faro.webp', name: 'Faros', title: 'Sin parrilla que estorbe', text: 'Como no tiene radiador que enfriar, el frente es liso y el aire pasa sin tropezar.' },
    { img: 'ln6-aro.webp', name: 'Aros', title: 'Aspas contra el viento', text: 'Aros aerodinámicos de 18 pulgadas que ayudan a estirar cada carga.' },
    { img: 'ln6-techo.webp', name: 'Techo', title: 'Cielo de extremo a extremo', text: 'Un solo cristal va del parabrisas a la luneta y llena la cabina de luz.' },
    { img: 'ln6-cabina.webp', name: 'Cabina', title: 'Todo en una pantalla', text: 'Tablero limpio, consola amplia y nada que te distraiga del camino.', list: ['Centrado de carril', 'Crucero adaptativo'] },
    { img: 'ln6-posterior.webp', name: 'Posterior', title: 'Se despide con calma', text: 'Una cola corta y levantada que ordena el aire al salir.' },
    { img: 'ln6-carga.webp', name: 'Carga', title: 'Enchufa y olvídate', text: 'Conéctalo al llegar y sal con la batería llena a la mañana siguiente.', list: ['Batería de 77 kWh'] }
  ],
  ur3: [
    { img: 'ur3-faro.webp', name: 'Faros', title: 'Mirada redonda', text: 'Dos faros circulares unidos por un panel negro que nadie confunde.' },
    { img: 'ur3-aro.webp', name: 'Aros', title: 'Grandes para su tamaño', text: 'Aros de 18 pulgadas que llenan todo el guardafango.' },
    { img: 'ur3-tablero.webp', name: 'Tablero', title: 'Pantalla de puerta a puerta', text: 'Las pantallas ocupan todo el ancho, sobre una repisa de acabado tipo madera.' },
    { img: 'ur3-posterior.webp', name: 'Posterior', title: 'El mismo gesto, por detrás', text: 'Las luces redondas se repiten atrás para que te reconozcan hasta en pleno tráfico.' },
    { img: 'ur3-carga.webp', name: 'Carga', title: 'Nariz al cargador', text: 'El puerto va en el capó: te estacionas de frente y conectas.', list: ['Batería de 52 kWh'] },
    { img: 'ur3-ciudad.webp', name: 'Ciudad', title: '3.92 metros', text: 'Entra en el espacio que los demás dejaron pasar.', list: ['Detección de peatones', 'Frenado autónomo'] }
  ],
  vr1: [
    { img: 'vr1-faro.webp', name: 'Faros', title: 'Todo tiene un motivo', text: 'Cada curva del frente lleva aire a los frenos y los radiadores.' },
    { img: 'vr1-aro.webp', name: 'Aros', title: 'Forjados', text: 'Miden 19 pulgadas adelante y 20 atrás, para poner la fuerza en el piso.', list: ['Frenos carbocerámicos'] },
    { img: 'vr1-tomas.webp', name: 'Costado', title: 'Esculpido por el aire', text: 'La puerta se hunde para guiar el aire hacia el motor central.' },
    { img: 'vr1-cenital.webp', name: 'Desde arriba', title: 'Una gota con ruedas', text: 'Cabina adelantada, cintura estrecha y hombros anchos sobre las ruedas de atrás.' },
    { img: 'vr1-posterior.webp', name: 'Posterior', title: 'Respira por atrás', text: 'La luz dibuja el contorno y deja el centro abierto para que salga el calor del V6.' },
    { img: 'vr1-perfil.webp', name: 'Perfil', title: '1.19 metros de alto', text: 'Tan bajo que el horizonte queda a la altura de tus ojos.', list: ['De 0 a 100 km/h en 3.0 s'] }
  ]
};
