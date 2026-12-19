const modules = [
  { title: 'Números binarios', icon: '01' },
  { title: 'Compuertas lógicas', icon: '02' }
];

const lessons = [
  {
    id: 'bits', module: 0, title: 'El lenguaje de los bits',
    intro: 'Un bit es la unidad más pequeña de información. Tiene dos estados posibles: 0 y 1. Combina varios bits para representar números.',
    lab: 'Panel de bits', instruction: 'Enciende o apaga un bit y observa cómo cambia el total.',
    concept: 'Cada posición tiene un peso',
    note: 'Desde la derecha, cada posición vale el doble que la anterior. Un bit encendido aporta su peso a la suma.',
    tip: 'Con 4 bits puedes representar 16 valores, del 0 al 15.',
    practice: [
      { prompt: 'Si solo enciendes el bit de peso 4, ¿qué número obtienes?', options: ['2', '4', '8'], answer: 1, steps: ['Coloca los bits así: 0100.', 'Solo la columna de peso 4 queda encendida.', 'La suma es 0 + 4 + 0 + 0 = 4.'] },
      { prompt: 'Empieza en 1011. ¿Qué resultado obtienes si apagas el bit de peso 2?', options: ['8', '9', '13'], answer: 1, steps: ['1011 tiene encendidos los pesos 8, 2 y 1.', 'Al apagar el peso 2 queda 1001.', 'La suma es 8 + 0 + 0 + 1 = 9.'] }
    ]
  },
  {
    id: 'binario-decimal', module: 0, title: 'De binario a decimal',
    intro: 'Para leer un número binario en decimal, multiplica cada bit por el peso de su posición. Luego suma los productos.',
    lab: 'Multiplica y suma', instruction: 'Elige un número. Recorre los pasos para seguir cómo se acumula el total.',
    concept: 'Potencias de 2',
    note: 'La primera columna desde la derecha es 2⁰ = 1. Hacia la izquierda siguen 2¹ = 2, 2² = 4 y 2³ = 8.',
    tip: 'Los ceros a la izquierda no cambian el valor. 0011 y 11 representan el mismo número.',
    practice: [
      { prompt: '¿Cuál es el valor decimal de 1101₂?', options: ['11', '12', '13'], answer: 2, steps: ['Asigna los pesos 8, 4, 2 y 1 a las columnas.', 'Los bits activos son los de peso 8, 4 y 1.', '8 + 4 + 0 + 1 = 13.'] },
      { prompt: '¿Cuál es el valor decimal de 0110₂?', options: ['5', '6', '7'], answer: 1, steps: ['Las posiciones 2² y 2¹ están encendidas.', 'Los productos son 0, 4, 2 y 0.', '0 + 4 + 2 + 0 = 6.'] }
    ]
  },
  {
    id: 'decimal-binario', module: 0, title: 'De decimal a binario',
    intro: 'Divide el número entre 2 y guarda el residuo. Repite con el cociente hasta llegar a 0. Los residuos leídos del último al primero forman el número binario.',
    lab: 'Divisiones sucesivas', instruction: 'Escribe un entero del 0 al 255. Avanza para ver dónde se coloca cada residuo.',
    concept: 'El orden de los residuos',
    note: 'El primer residuo es el bit de la derecha. Cada residuo nuevo se coloca a su izquierda.',
    tip: 'Un número par deja residuo 0. Un número impar deja residuo 1.',
    practice: [
      { prompt: '¿Cómo se escribe 6 en binario?', options: ['011', '110', '101'], answer: 1, steps: ['6 ÷ 2 da cociente 3 y residuo 0.', '3 ÷ 2 deja 1 y 1 ÷ 2 deja 1.', 'Lee los residuos desde el último: 110.'] },
      { prompt: 'Al convertir 19, ¿cuál será el bit de la derecha?', options: ['0', '1', '2'], answer: 1, steps: ['19 ÷ 2 da cociente 9 y residuo 1.', 'El primer residuo siempre ocupa el lugar de la derecha.', 'El bit de la derecha es 1.'] }
    ]
  },
  {
    id: 'representaciones', module: 0, title: 'Otras representaciones',
    intro: 'Puedes expresar el mismo valor en base 2 (binario), base 8 (octal), base 10 (decimal) o base 16 (hexadecimal). Un byte agrupa ocho bits.',
    lab: 'Un valor, cuatro bases', instruction: 'Selecciona una base de entrada y escribe un valor equivalente a un entero del 0 al 255.',
    concept: 'Agrupa desde la derecha',
    note: 'Cada tres bits forman un dígito octal. Cada cuatro bits forman un dígito hexadecimal.',
    tip: 'En hexadecimal, A, B, C, D, E y F representan los valores 10, 11, 12, 13, 14 y 15.',
    practice: [
      { prompt: '¿Qué dígito hexadecimal equivale a 1110₂?', options: ['D', 'E', 'F'], answer: 1, steps: ['1110 es un grupo de cuatro bits.', '8 + 4 + 2 + 0 = 14.', 'El dígito hexadecimal de valor 14 es E.'] },
      { prompt: '¿Cómo se escribe 101011₂ en octal?', options: ['35', '43', '53'], answer: 2, steps: ['Agrupa los bits de tres en tres: 101 | 011.', '101 vale 4 + 1 = 5 y 011 vale 2 + 1 = 3.', 'Los dígitos juntos forman 53₈.'] }
    ]
  },
  {
    id: 'compuertas', module: 1, title: 'AND, OR y NOT',
    intro: 'Una compuerta transforma sus entradas binarias en una salida. AND pide dos unos, OR pide al menos un uno y NOT invierte su única entrada.',
    lab: 'Simulador de compuertas', instruction: 'Elige una compuerta y cambia sus entradas. La tabla resalta la combinación del circuito.',
    concept: 'Lee una tabla de verdad',
    note: 'Cada fila muestra una combinación de entradas. La columna Y indica la salida para esa combinación.',
    tip: 'Verde y 1 indican una señal activa. Gris y 0 indican una señal inactiva.',
    practice: [
      { prompt: '¿Cuál es la salida de AND si A = 1 y B = 0?', options: ['0', '1'], answer: 0, steps: ['AND necesita que ambas entradas sean 1.', 'B vale 0, así que falta una entrada activa.', 'La salida Y es 0.'] },
      { prompt: 'Si OR recibe 0 y 1 y luego NOT invierte el resultado, ¿qué sale de NOT?', options: ['0', '1'], answer: 0, steps: ['OR recibe un 1 y entrega 1.', 'NOT recibe ese 1 y lo invierte.', 'La salida final es 0.'] }
    ]
  },
  {
    id: 'compuertas-derivadas', module: 1, title: 'XOR, NAND, NOR y XNOR',
    intro: 'XOR se activa cuando las entradas son distintas. NAND, NOR y XNOR invierten respectivamente el resultado de AND, OR y XOR.',
    lab: 'Compara las salidas', instruction: 'Cambia de compuerta con las mismas entradas para comparar el resultado en la tabla.',
    concept: 'El círculo invierte la salida',
    note: 'Un círculo al final del símbolo indica una inversión. Por ejemplo, OR con un círculo a la salida representa NOR.',
    tip: 'Con A = 1 y B = 1, OR entrega 1 mientras XOR entrega 0. Con entradas iguales, XNOR entrega 1.',
    practice: [
      { prompt: '¿Cuál es la salida de XOR con A = 1 y B = 1?', options: ['0', '1'], answer: 0, steps: ['XOR comprueba si las entradas son distintas.', 'Las dos entradas valen 1 y son iguales.', 'XOR entrega 0.'] },
      { prompt: 'Para A = 1 y B = 0, ¿qué salidas producen NAND y NOR, en ese orden?', options: ['0 y 1', '1 y 0', '1 y 1'], answer: 1, steps: ['AND entrega 0. NAND lo invierte y entrega 1.', 'OR entrega 1. NOR lo invierte y entrega 0.', 'Las salidas son 1 y 0, respectivamente.'] }
    ]
  },
  {
    id: 'circuitos', module: 1, title: 'Circuitos y desafío final',
    intro: 'En un circuito, la salida de una compuerta puede convertirse en la entrada de otra. Sigue las conexiones para resolver Y = (A AND B) OR (NOT C).',
    lab: 'Sigue la señal', instruction: 'Cambia A, B y C. Luego avanza por el circuito para ver qué calcula cada compuerta.',
    concept: 'Primero las salidas intermedias',
    note: 'Calcula X = A AND B y Z = NOT C. Después lleva X y Z a la última compuerta OR.',
    tip: 'Si C es 0, NOT C vale 1 y la salida final se activa sin importar A o B.',
    practice: [
      { prompt: 'Si A = 1, B = 0 y C = 0, ¿cuánto vale Y?', options: ['0', '1'], answer: 1, steps: ['A AND B = 1 AND 0 = 0.', 'NOT C = NOT 0 = 1.', 'Y = 0 OR 1 = 1.'] },
      { prompt: 'Si C = 1, ¿qué entradas A y B encienden Y?', options: ['A = 0 y B = 1', 'A = 1 y B = 0', 'A = 1 y B = 1'], answer: 2, steps: ['NOT C = 0, así que OR depende de A AND B.', 'AND solo se activa con dos unos.', 'A y B tienen que valer 1.'] }
    ]
  }
];
