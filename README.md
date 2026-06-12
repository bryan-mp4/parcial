# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.


# Análisis de Referente: Trello — Patrón de Drag & Drop

**Asignatura:** Desarrollo de Interfaces  
**Proyecto:** Falcón Mensajería — tienda web en React + Vite  
**Referente analizado:** Trello — https://trello.com  
**Patrón estudiado:** Arrastre de tarjetas entre listas (drag & drop)  

---

## 1. Identificación del stack tecnológico

Verificado con **Wappalyzer** (extensión de navegador) y **React DevTools**:

| Herramienta de verificación | Resultado |
|---|---|
| Wappalyzer | React, Webpack, Node.js |
| React DevTools | Árbol de componentes React visible; confirma hooks (`useState`, `useReducer`, context providers) |
| Inspector de red (DevTools) | Bundles `.js` con nomenclatura de Webpack; no hay recarga de página en ninguna interacción |

**Conclusión verificada:** Trello está construido con **React** (versión de producción, sin DevTools en modo debug). El bundler es Webpack. No usa Next.js ni Remix: es una SPA (Single Page Application) pura.

---

## 2. Descripción de la interfaz

Trello presenta un tablero horizontal compuesto por **listas** (columnas) que contienen **tarjetas** (cards). La estructura visual es:

```
┌─────────────────────────────────────────────────────┐
│  [Lista: Por hacer]  [Lista: En progreso]  [Lista: Hecho]  [+ Añadir lista]  │
│  ┌────────────┐      ┌────────────┐        ┌────────────┐                    │
│  │ Tarjeta A  │      │ Tarjeta C  │        │ Tarjeta E  │                    │
│  │ Tarjeta B  │      │ Tarjeta D  │        │            │                    │
│  └────────────┘      └────────────┘        └────────────┘                    │
└─────────────────────────────────────────────────────┘
```

La interfaz es **completamente estática en cuanto a navegación**: no existe una barra de dirección que cambie, no hay recarga de página. Todo ocurre en `/#/b/{board-id}`.

---

## 3. El patrón interactivo: drag & drop de tarjetas

### 3.1 Qué ocurre visualmente al arrastrar

1. El usuario hace clic sostenido sobre una tarjeta.
2. La tarjeta original se vuelve semitransparente (opacidad reducida) o se convierte en un "fantasma" en su posición original.
3. Aparece un **clon visual** (drag overlay) que sigue el cursor, con sombra elevada (`box-shadow`) para dar sensación de profundidad.
4. Al pasar sobre otra lista, aparece un **placeholder** (espacio vacío azul) que indica dónde caerá la tarjeta.
5. Al soltar, la tarjeta se inserta en la nueva posición con una animación de transición suave.

### 3.2 Qué pasa con el estado

Este es el núcleo del patrón. Trello implementa **UI optimista** en el drag & drop:

**Antes del drop (durante el arrastre):**
- El estado interno de React ya calcula la posición destino en tiempo real.
- No se realiza ninguna petición al servidor.
- El DOM se actualiza de forma especulativa: el placeholder se mueve al ritmo del cursor.

**Al soltar (drop):**

```
Usuario suelta la tarjeta
        ↓
1. Estado local de React se actualiza INMEDIATAMENTE
   (la tarjeta aparece en la nueva posición al instante)
        ↓
2. Se lanza petición PATCH/PUT al servidor de Trello
   en segundo plano (no bloquea la UI)
        ↓
3a. Si el servidor confirma → nada cambia visualmente (ya estaba actualizado)
3b. Si el servidor falla  → se revierte al estado anterior (rollback)
```

Esto es exactamente el **patrón de UI optimista**: se actúa como si la operación hubiera tenido éxito antes de que el servidor lo confirme.

### 3.3 Qué se actualiza y qué NO se recarga

| Elemento | ¿Se actualiza? | ¿Recarga la página? | Mecanismo |
|---|---|---|---|
| Posición de la tarjeta en la lista destino | ✅ Sí, inmediato | ❌ No | Estado React (re-render del árbol de listas) |
| Contador de tarjetas de cada lista | ✅ Sí, inmediato | ❌ No | Derivado del mismo estado |
| El resto de tarjetas de la lista origen | ✅ Sí (se compactan) | ❌ No | React reconcilia solo los nodos afectados |
| Las otras listas no involucradas | ❌ No se re-renderizan | ❌ No | React no toca componentes sin cambios de props |
| URL del navegador | ❌ No cambia | ❌ No | Sigue siendo `/#/b/{id}` |
| Header / barra de navegación | ❌ No | ❌ No | Componente separado, no recibe nuevas props |
| Persistencia (base de datos) | ✅ Sí, en segundo plano | ❌ No | Fetch/XHR asíncrono silencioso |

**Punto clave:** React re-renderiza únicamente los componentes cuyo estado o props cambiaron. Si muevo una tarjeta de la lista A a la lista B, sólo los componentes `<Lista A>` y `<Lista B>` reciben nuevas props; todo lo demás permanece intacto en el Virtual DOM.

### 3.4 Eventos del ciclo de drag & drop

```
onDragStart  →  captura el id de la tarjeta activa, activa estilos de "levitación"
onDragOver   →  calcula posición destino, actualiza el placeholder en tiempo real
onDrop       →  confirma la nueva posición en el estado, lanza petición al servidor
onDragEnd    →  limpia el estado temporal (overlay, placeholder, opacidades)
```

---

## 4. Conexión con el proyecto Falcón

El proyecto **Falcón Mensajería** implementa el mismo patrón en dos lugares, usando la librería **`@dnd-kit`** (la misma familia de primitivos que inspiró el patrón de Trello en React moderno):

### 4.1 En `CartDrawer.jsx` — Reordenamiento de ítems del carrito

```jsx
// Mismo patrón que Trello: DndContext + SortableContext
<DndContext
  sensors={sensors}
  collisionDetection={closestCenter}
  onDragStart={handleDragStart}
  onDragEnd={handleDragEnd}
>
  <SortableContext items={items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
    <ul className="cart-list">
      {items.map((item) => <CartItem key={item.id} item={item} ... />)}
    </ul>
  </SortableContext>
  <DragOverlay>
    {activeItem && <div className="drag-ghost">...</div>}
  </DragOverlay>
</DndContext>
```

Al igual que en Trello, el reordenamiento es **inmediato en el estado** (`reorderItems(arrayMove(...))`) sin ninguna petición de red.

### 4.2 En `FavoritesDrawer.jsx` — Reordenamiento de favoritos

Mismo patrón: `useSortable` por ítem, `arrayMove` en `onDragEnd`, `reorderFavorites(newOrder)` en el store de Zustand.

### 4.3 UI optimista en `cartStore.js`

Falcón también implementa UI optimista al agregar al carrito:

```js
addItem: (product) => {
  // 1. Actualiza el estado INMEDIATAMENTE (como Trello al soltar)
  set((state) => ({ items: [...state.items, { ...product, qty: 1, optimistic: true }] }));

  // 2. "Confirma" después de 500ms (simula respuesta del servidor)
  setTimeout(() => {
    set((state) => ({
      items: state.items.map((i) =>
        i.id === product.id ? { ...i, optimistic: false } : i
      ),
    }));
  }, 500);
},
```

El flag `optimistic: true` muestra el badge "Confirmando…" en el `CartItem`, exactamente como Trello muestra indicadores de sincronización.

---

## 5. Diferencias y similitudes clave

| Aspecto | Trello | Falcón |
|---|---|---|
| Framework | React (SPA) | React + Vite (SPA) |
| Librería drag & drop | Interna / `react-beautiful-dnd` (históricamente) | `@dnd-kit/core` + `@dnd-kit/sortable` |
| Estado global | Redux / contexto propio | Zustand |
| UI optimista | ✅ Al mover tarjetas | ✅ Al agregar al carrito |
| Recarga de página en interacción | ❌ Nunca | ❌ Nunca |
| Drag overlay (fantasma visual) | ✅ Sí | ✅ Sí (`DragOverlay`) |
| Rollback en error | ✅ Sí (servidor) | ⚠️ Simulado (sin servidor real) |

---

## 6. Conclusión

Trello es el referente canónico del patrón drag & drop en aplicaciones web modernas. Su implementación demuestra los tres principios que Falcón también aplica:

1. **Actualización inmediata del estado local** antes de cualquier confirmación externa.
2. **Re-renders quirúrgicos**: React sólo actualiza los componentes afectados, no la página completa.
3. **Persistencia asíncrona y silenciosa**: el usuario no espera al servidor para ver el resultado de su acción.

El proyecto Falcón es, en escala reducida, una aplicación del mismo modelo mental: una SPA donde las interacciones (agregar al carrito, reordenar, marcar favoritos) modifican un store global (Zustand) que propaga cambios reactivamente a los componentes suscritos, sin recargas y con retroalimentación visual inmediata.