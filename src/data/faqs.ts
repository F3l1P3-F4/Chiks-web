export const faqGroups = [
  {
    id: 'presupuestos',
    navLabel: 'Presupuestos',
    title: 'Solicitud de presupuesto',
    items: [
      { question: '¿Qué información conviene preparar para consultar?', answer: 'Indicá el producto o servicio que necesitás, una cantidad aproximada, la idea de personalización y la fecha deseada. Si tenés un diseño o referencias, preparalos para compartirlos por un canal de contacto confirmado.' },
      { question: '¿Dónde puedo solicitar un presupuesto?', answer: 'Abrí una ficha, indicá la cantidad y las observaciones, y agregá el producto a Mi consulta. También podés usar «Solicitar presupuesto» para guardar esa selección y continuar. En Mi consulta completá Tus datos y pulsá «Revisar solicitud». Después de revisar y aceptar continuar, «Enviar consulta por WhatsApp» abre el mensaje preparado para que confirmes el envío desde WhatsApp.' },
      { question: '¿Revisar el resumen significa que ya envié la consulta?', answer: 'No. Preparar, revisar, copiar o abrir WhatsApp no envía la consulta. Revisá el mensaje y presioná Enviar desde WhatsApp. Si el resumen es extenso, copialo completo y pegalo en el chat. Abrir el chat no confirma el envío ni la recepción.' },
      { question: '¿Puedo hacer una consulta sin seleccionar productos?', answer: 'Sí. En Contacto podés abrir WhatsApp para hacer una pregunta general o consultar por un proyecto que no encuentres en el catálogo. No necesitás agregar productos a Mi consulta.' },
    ],
  },
  {
    id: 'personalizacion',
    title: 'Personalización',
    items: [
      { question: '¿Qué productos puedo personalizar?', answer: 'El catálogo incluye indumentaria, artículos de merchandising y soluciones gráficas. Podés explorar las categorías para conocer los productos y consultar las opciones para tu proyecto.' },
      { question: '¿Qué técnica corresponde a mi producto?', answer: 'Las fichas existentes describen opciones de personalización. La técnica, los materiales y los colores adecuados para cada pedido deben confirmarse antes de avanzar.', pending: true },
    ],
  },
  {
    id: 'archivos',
    navLabel: 'Archivos',
    title: 'Archivos de diseño',
    items: [
      { question: '¿En qué formato debo enviar mi diseño?', answer: 'Los formatos admitidos, la resolución, las medidas y la necesidad de archivos vectoriales deben confirmarse según el trabajo. Conservá el archivo original de tu diseño para poder consultar estos requisitos. La carga de archivos desde la web todavía no está habilitada; su incorporación está pendiente de decisión.', pending: true },
    ],
  },
  {
    id: 'produccion',
    title: 'Producción',
    items: [
      { question: '¿Hay una cantidad mínima por pedido?', answer: 'Las cantidades mínimas y las condiciones de producción deben confirmarse para el producto y la personalización elegidos.', pending: true },
      { question: '¿Cuánto demora la producción?', answer: 'El plazo de producción debe confirmarse para cada pedido. La fecha deseada puede indicarse al consultar, pero no constituye una fecha de entrega acordada.', pending: true },
    ],
  },
  {
    id: 'entrega',
    title: 'Entrega',
    items: [
      { question: '¿Cómo se coordina la entrega o el retiro?', answer: 'Las modalidades de entrega y retiro, las zonas de envío, los costos y los horarios están pendientes de confirmación.', pending: true },
    ],
  },
];
