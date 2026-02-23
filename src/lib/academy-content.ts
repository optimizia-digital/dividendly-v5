import { LucideIcon, BookOpen, TrendingUp, LayoutDashboard, ShieldCheck, Trophy, Target, Lightbulb, UserCheck, BarChart3 } from 'lucide-react';

export interface AcademyLesson {
    id: string;
    title: string;
    duration: string; // e.g., "3 min"
    content: string; // Markdown supported
    image?: string;
    icon?: LucideIcon;
    quiz?: {
        question: string;
        options: string[];
        correctIndex: number;
        explanation: string;
    };
}

export interface AcademyModule {
    id: string;
    title: string;
    description: string;
    icon: LucideIcon;
    level: 'Principiante' | 'Intermedio' | 'Avanzado';
    lessons: AcademyLesson[];
}

export const ACADEMY_CONTENT: AcademyModule[] = [
    {
        id: 'module-1',
        title: 'Nivel 1: Los Cimientos',
        description: 'Descubre por qué Dividendly es diferente y cómo funciona nuestra filosofía de inversión.',
        icon: UserCheck,
        level: 'Principiante',
        lessons: [
            {
                id: 'm1-l1',
                title: 'Bienvenido al Método Dividendly',
                duration: '2 min',
                icon: Lightbulb,
                content: `
### ¿Te has sentido perdido invirtiendo?

Llevo muchos años invirtiendo y me di cuenta de algo crucial: **el tiempo es dinero**.  
Pasaba horas analizando empresas, mirando gráficos y noticias, para a menudo terminar dudando de mis decisiones.

El problema era la **subjetividad**.  
Cuando inviertes basándote en sensaciones o noticias, las emociones te juegan malas pasadas.

**Dividendly nace para eliminar las emociones de la ecuación.**
Hemos creado un sistema que analiza objetivamente miles de datos por ti y te dice exactamente qué comprar y cuándo, basándose en matemáticas puras, no en corazonadas.

En este nivel aprenderás los 4 pilares que hacen de este método una estrategia ganadora a largo plazo.
`,
                quiz: {
                    question: "¿Cuál es el principal enemigo del inversor que Dividendly elimina?",
                    options: ["Las comisiones del broker", "La falta de capital", "La subjetividad y las emociones", "El tiempo"],
                    correctIndex: 2,
                    explanation: "Exacto. Dividendly usa datos objetivos para que tus decisiones no dependan de cómo te sientas ese día."
                }
            },
            {
                id: 'm1-l2',
                title: 'Objetivo: Rentabilidad y Tranquilidad',
                duration: '3 min',
                icon: Target,
                content: `
### ¿Qué buscamos con Dividendly?

No buscamos hacernos ricos de la noche a la mañana con criptomonedas o acciones meme.  
Buscamos algo más valioso: **Libertad y Seguridad**.

El método combina dos potentes motores de crecimiento:
1.  **Revalorización**: Comprar empresas sólidas que crecen año tras año.
2.  **Dividendos**: Recibir pagos periódicos solo por ser dueño de esas empresas.

Imagina recibir un "sueldo" cada mes sin trabajar, solo porque tus empresas trabajan para ti. Eso es el interés compuesto en acción.

> "El interés compuesto es la octava maravilla del mundo." - Albert Einstein
`,
                quiz: {
                    question: "¿Cuáles son los dos motores de crecimiento del método?",
                    options: ["Compra y Venta rápida", "Revalorización y Dividendos", "Ahorro y Gasto", "Suerte y Paciencia"],
                    correctIndex: 1,
                    explanation: "Correcto. Ganamos dinero porque la acción sube de precio Y porque nos pagan dividendos periódicos."
                }
            }
        ]
    },
    {
        id: 'module-2',
        title: 'Nivel 2: Los 4 Pilares',
        description: 'Domina las variables clave: Peso, Dividendo, Sector y Tendencia.',
        icon: ShieldCheck,
        level: 'Intermedio',
        lessons: [
            {
                id: 'm2-l1',
                title: 'Pilar 1: El Equilibrio (% Cartera)',
                duration: '4 min',
                icon: BarChart3,
                content: `
### No pongas todos los huevos en la misma cesta... incluso si la cesta es buena.

Imagina que tienes 10.000€ y pones 8.000€ en una sola empresa. Si esa empresa cae un 50%, has perdido casi la mitad de tu patrimonio.

**El criterio "% Cartera" nos protege de esto.**
El algoritmo penaliza las empresas que ya ocupan mucho peso en tu cartera y premia las que tienes poco o nada.

**El objetivo**: Que todas tus inversiones tengan un peso similar. Así, si una falla, tu patrimonio apenas lo nota. Si una triunfa, todas contribuyen al éxito.
`,
            },
            {
                id: 'm2-l2',
                title: 'Pilar 2: La Diversificación (Sector)',
                duration: '3 min',
                icon: LayoutDashboard,
                content: `
### ¿Y si todo el sector tecnológico se hunde?

Si tienes 10 empresas, pero las 10 son tecnológicas, **no estás diversificado**.  
Es como tener 10 casas en la misma calle: si hay un terremoto en esa calle, lo pierdes todo.

**El criterio "Sector" vigila esto por ti.**
Si ya tienes muchas empresas de Tecnología, el sistema dejará de recomendarte tecnología y te sugerirá Salud, Consumo o Energía.

Queremos una cartera "todoterreno" que funcione bien pase lo que pase en la economía.
`,
            },
            {
                id: 'm2-l3',
                title: 'Pilar 3: La Calidad (Dividendo)',
                duration: '3 min',
                icon: Trophy,
                content: `
### Dinero en tu bolsillo, pase lo que pase.

El dividendo es la prueba de que una empresa es real y gana dinero.  
Una empresa puede maquillar sus cuentas, pero no puede maquillar el dinero que te ingresa en el banco.

**Puntuamos alto a empresas que:**
*   Pagan dividendos sostenibles.
*   Han incrementado esos pagos durante años.
*   Tienen un buen rendimiento (Yield) actual.

Es tu flujo de caja pasivo.
`,
            },
            {
                id: 'm2-l4',
                title: 'Pilar 4: El Momento (Tendencia)',
                duration: '4 min',
                icon: TrendingUp,
                content: `
### Comprar barato, vender caro (o no vender nunca).

Incluso las mejores empresas pueden estar caras.  
No queremos pagar de más.

**El criterio "Tendencia" busca dos cosas a la vez:**
1.  **Solidez**: Que la empresa suba a largo plazo (3-5 años).
2.  **Oportunidad**: Que haya caído un poco recientemente (último mes).

Buscamos ese "punto dulce": una empresa ganadora que está de rebajas temporalmente.
`,
                quiz: {
                    question: "¿Qué busca el criterio de tendencia idealmente?",
                    options: ["Que la acción esté en máximos históricos", "Que la acción esté en mínimos históricos", "Tendencia alcista a largo plazo + pequeña caída reciente", "Que la acción no se mueva"],
                    correctIndex: 2,
                    explanation: "¡Eso es! Buscamos calidad (tendencia alcista) pero a buen precio (caída reciente)."
                }
            }
        ]
    },
    {
        id: 'module-3',
        title: 'Nivel 3: Maestro de la App',
        description: 'Aprende a usar el Simulador y el Optimizador para potenciar tus resultados.',
        icon: BookOpen,
        level: 'Avanzado',
        lessons: [
            {
                id: 'm3-l1',
                title: 'Tu rutina mensual',
                duration: '2 min',
                icon: LayoutDashboard,
                content: `
### Cómo usar Dividendly en tu día a día

No necesitas estar pegado a la pantalla. De hecho, el método funciona mejor si le dedicas **15 minutos al mes**.

1.  **Ahorra**: Separa tu aportación mensual (ej. 200€).
2.  **Consulta el Top Inversiones**: Abre la app y mira qué acciones tienen mayor puntuación HOY.
3.  **Compra**: Ejecuta la compra en tu broker.
4.  **Registra**: Añade la transacción en "Mi Cartera".
5.  **Olvida**: Cierra la app y disfruta de tu vida hasta el mes que viene.

Así de simple. Sin estrés, sin dudas.
`,
            },
            {
                id: 'm3-l2',
                title: 'El poder del Optimizador',
                duration: '3 min',
                icon: Target,
                content: `
### Ajusta el método a ti

En la pestaña "Top Inversiones", verás un radar y unos deslizadores.
Por defecto, usamos el perfil "Equilibrado", pero puedes cambiarlo.

*   ¿Eres joven y quieres riesgo? Sube la **Tendencia**.
*   ¿Quieres vivir de rentas ya? Sube el **Dividendo**.
*   ¿Te da miedo la volatilidad? Sube **% Cartera** y **Sector**.

La puntuación de las acciones cambiará instantáneamente para adaptarse a TUS reglas.
`,
                quiz: {
                    question: "Si quiero vivir de rentas pronto, ¿qué factor debería priorizar?",
                    options: ["Tendencia", "Dividendo", "% Cartera", "Sector"],
                    correctIndex: 1,
                    explanation: "El dividendo es el pago en efectivo. Priorízalo si buscas rentas inmediatas."
                }
            }
        ]
    }
];
