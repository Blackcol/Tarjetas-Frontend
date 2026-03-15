# 💳 Frontend

Esta es la interfaz gráfica para el sistema de administración de tarjetas y transacciones, desarrollada con **React** y **TypeScript**.

## 🚀 Arquitectura y Tecnologías

- **React 18 + Vite**: Para una experiencia de desarrollo ultrarrápida y un empaquetado eficiente.
- **TypeScript**: Garantiza la integridad de los datos y facilita el mantenimiento mediante tipado estático (Modelos de Tarjetas y Transacciones).
- **Axios**: Cliente HTTP configurado para comunicación escalable con el backend Spring Boot.
- **Lucide React**: Set de iconos premium para una UI profesional.
- **Vanilla CSS (Modern)**: Uso de variables CSS y diseño responsivo sin dependencias externas pesadas.

## 🏛️ Estructura del Proyecto (Clean Architecture approach)

- `src/api`: Capa de servicios que encapsula los llamados REST al backend WebFlux.
- `src/components`: Componentes UI reutilizables y modulares.
- `src/pages`: Vistas principales de la aplicación (Dashboard, Tarjetas, Transacciones).
- `src/hooks`: Lógica de negocio extraída en hooks (como la persistencia de historial en LocalStorage para esta demo).
- `src/types`: Interfaces TypeScript alineadas con las entidades DTO del Backend.

## 🛠️ Requerimientos Cumplidos

- [x] **Visualizar Tarjetas**: Lista con enmascaramiento de PAN y estados en tiempo real.
- [x] **Registrar Tarjeta**: Formulario con validaciones y feedback de éxito.
- [x] **Enrolamiento**: Proceso de activación mediante código de validación.
- [x] **Botón de Pagos**: Creación de transacciones vinculadas a tarjetas activas.
- [x] **Historial de Transacciones**: Visualización de pagos realizados.
- [x] **Anulación**: Lógica para anular compras (limitado a 5 minutos).
- [x] **Análisis Estático**: Configurado vía ESLint y TypeScript.

## 📦 Ejecución

```bash
npm install
npm run dev
```

> **Nota:** Esta interfaz ha sido diseñada con un enfoque bancario profesional, priorizando la seguridad (enmascaramiento), la experiencia de usuario (feedback inmediato) y la calidad del código (Tipado estático).
