# ADR 0003: Convenciones de código

- Estado: aceptada
- Fecha: 2026-12-08

## Contexto
Queremos un proyecto limpio y fácil de mantener, también por dentro. Las reglas deben estar escritas y, cuando se pueda, comprobarse automáticamente.

## Decisión

### Frontend
- `src/components/ui/`: componentes genéricos, sin conocimiento del dominio.
- `src/views/<dominio>/`: las pantallas.
- `src/features/<dominio>/`: las piezas de cada dominio, en `components/` (tablas, formularios…), `api/` y `hooks/`.
- `src/types/`: los tipos de datos, un archivo por entidad. Las props de un componente se quedan con él.
- `src/constants/`: constantes de la aplicación, cada grupo en su carpeta, sin archivos sueltos:
  - `enums/`: los conjuntos cerrados de valores, como `enum` de TypeScript y con el mismo nombre que en PHP. No se escriben sus textos a mano. Para ello se desactiva `erasableSyntaxOnly`.
  - `navigation/`: entradas de la barra lateral.
  - `paths/`: las URL de todas las pantallas. Ningún otro archivo de la app las escribe a mano.
  - `routes/`: un archivo de rutas por dominio; `index.ts` monta el árbol.
- `src/tests/<dominio>/`: los tests, separados por dominio.
- Lo que se comparte se centraliza, para encontrarlo fácilmente cuando la app crezca.
- Antes de crear una vista o un componente se busca uno que se pueda reutilizar.
- Los tokens de diseño (color, espaciado, tipografía) se definen una sola vez.
- Ningún archivo de `src/` supera las 200 líneas (objetivo: 150).
- Todas las pantallas viven dentro de la plantilla de administración (`src/layout/`) y se pintan con `PageLayout`, que les da las migas de pan (`PageHeader`).
- Toda pantalla secundaria (crear, editar…) tiene botón de atrás (`backTo`) y avisa antes de perder cambios: marca `isDirty` en el store de Zustand con `useDirtyForm`.

### Backend
| Pieza | Responsabilidad |
|---|---|
| Controller | Recibe la petición y devuelve la respuesta, sin lógica de negocio |
| Form Request | Validación y autorización de la entrada |
| Action | Un único caso de uso |
| Service | Lógica compartida por varias Actions o integración externa |
| Policy | Permisos sobre un modelo |
| API Resource | Forma del JSON de salida |
| Model | Relaciones, casts y scopes |

No usamos repositorios: Eloquent ya cumple ese papel. Para consultas complejas, scopes o clases Query.

El backend no tiene límite de líneas.

## Consecuencias
- El límite de líneas lo comprueban `scripts/check-line-limit.sh` en el CI y un hook de Claude Code.
- La reutilización y las capas del backend se revisan en cada PR.
