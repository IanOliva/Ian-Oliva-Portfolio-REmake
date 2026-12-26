export default {
  language: { label: "Idioma" },
  quality: { label: "Calidad", high: "Alta", low: "Baja" },
  settings: { label: "Ajustes", language: "Idioma", graphics: "Gráficos", flashlight: "Linterna", sound: "Sonido" },
  flashlight: { label: "Linterna", toggle: "Encender o apagar la linterna", on: "Encendida", off: "Apagada" },
  sound: { label: "Sonido", toggle: "Activar o desactivar el sonido ambiente", on: "Activado", off: "Silenciado" },
   intro: {
    title: "BIENVENIDO",
    subtitle: "Una presentación con una estética survival horror.",
    loadingScene: "CARGANDO ESCENA...",
    ready: "Escena lista. Ya puedes continuar.",
    continue: "CONTINUAR",
    entering: "ACCEDIENDO...",
  },
  projectFiles: { label: "Expedientes de proyectos", role: "Rol", tech: "Tecnologías", open: "Abrir proyecto", noLink: "Sin enlace público", noPhoto: "FOTO EXTRAVIADA" },
  nav: {
    label: "Secciones",
    hero: "Inicio",
    about: "Sobre mí",
    projects: "Proyectos",
    contact: "Contacto",
  },
  // Texto del aviso al apuntar un objeto. La clave es el id del objeto.
  objects: {
    hero: "Ver mi presentación",
    about: "Leer sobre mí",
    projects: "Ver mis proyectos",
    contact: "Contactarme",
    ending: "Abrir la puerta",          
    endingLocked: "Examinar la puerta", 
  },
 
  // Título del modal. La clave es la sección activa.
  sections: {
    hero: "Presentación",
    about: "Sobre mí",
    projects: "Proyectos",
    skills: "Habilidades técnicas",
    contact: "Contacto",
    ending: "Fin del expediente",
  },
  prompt: { action: "Clic", keyboardAction: "Enter" },
  modal: { close: "Cerrar" },
  loading: {
    label: "Cargando el entorno",
    hint: "La primera vez tarda más porque se descargan los modelos 3D.",
    error:
      "No se pudo cargar el entorno. Revisá tu conexión y volvé a intentar.",
    retry: "Recargar",
  },
    exploration: {
    label: "ARCHIVOS REVISADOS",
    doorReady: "Algo se movió detrás de la puerta.",
    goToDoor: "Ir a la puerta",
  },
   // Bloque nuevo (junto a exploration):
  narrator: {
    locked: "Aún no puedo ir por aquí.",
    board: {
      arrive: "Al parecer, alguien está interesado en él.",
      ian: "Ha sido marcado, como si temieran olvidar su cara.",
      map: "Argentina... ¿Otra coronación de gloria?",
      cudi: "CUDI, 2021. Su comienzo. Aquí aún no sabía lo que buscaba...",
      utn: "UTN, 2024. La fachada sigue igual, pero tras su paso ha sufrido grandes cambios.",
      jala: "Jalasoft, 2026. La foto más reciente. Quizás esté ahí.",
      dossier: "Un expediente con su nombre. Alguien tomó notas sobre él.",
    },
  },
  inspect: {
    label: "Examinar el tablero",
    title: "EXAMINANDO",
    exit: "Volver",
    open: "Clic para abrir",
    items: {
      ian: "Retrato",
      map: "Mapa",
      cudi: "Polaroid 2021",
      utn: "Polaroid 2024",
      jala: "Polaroid 2026",
      dossier: "Expediente",
    },
  },
  // Contenido de cada sección. Las llaves {así} marcan texto resaltado.
  content: {
    hero: {
      file: "EXPEDIENTE CLASIFICADO",
      subject: "SUJETO",
      dossier:
        "{[}Archivo clasificado{]}: Desarrollador especializado en {desarrollo web}. Estado: {activo}. Misión: crear experiencias digitales intuitivas y eficientes. Visto por última vez en instalaciones de formación avanzadas de {Ingeniería de Software}.",
      objectiveLabel: "OBJETIVO",
      objective:
        "Explora la habitación. Cada objeto guarda un archivo: apúntalo y haz clic, o usa el menú superior para ir directo.",
    },
    about: {
      title: "Sobre mi",
      profile:
        "Perfil orientado a [desarrollo web] moderno. Presenta habilidad para convertir ideas en prototipos estables y usables. Mantiene rutina continua de mejora, aprendizaje y refinamiento de procesos.",
      records:
        "Registros internos indican que el sujeto emplea [tecnologías avanzadas].",
      contactCta: "Contáctame",
      cvCta: "Ver CV",
      technologies: "Tecnologías",
    },
    projects: {
      title: "Proyectos destacados",
      intro: "Aquí están algunos de mis proyectos destacados:",
      viewProject: "Ver proyecto",
      previous: "Proyecto anterior",
      next: "Proyecto siguiente",
    },
    technical: {
      eyebrow: "BASE DE DATOS TÉCNICA // IO-01",
      title: "PERFIL TÉCNICO",
      intro:
        "Análisis técnico de los conocimientos actuales de programación, herramientas de desarrollo y experiencia en sistemas.",
      selected: "TECNOLOGÍA SELECCIONADA",
      proficiency: "NIVEL DE DOMINIO",
      knowledge:
        "Conocimientos técnicos adquiridos mediante formación académica, proyectos personales y experiencia práctica de desarrollo.",
      educationTitle: "EDUCACIÓN",
    },
    contact: {
      title: "Contacto",
      intro:
        "¿Tienes algún proyecto en mente o quieres colaborar? No dudes en contactarme. Siempre estoy abierto a discutir nuevas oportunidades.",
      infoTitle: "Información de contacto",
      location: "Ubicación",
      connect: "Conecta conmigo",
      formTitle: "Envía un mensaje",
      name: "Tu nombre",
      email: "Tu email",
      message: "Tu mensaje",
      messagePlaceholder: "Escribe tu mensaje...",
      send: "Enviar",
      sending: "Enviando...",
      success: "✅ ¡Mensaje enviado con éxito!",
      error: "❌ Error al enviar el mensaje:",
    },
     ending: {
      eyebrow: "ARCHIVO FINAL // IO-01",
      time: "TIEMPO EN LA HABITACIÓN",
      message: "Todos los archivos fueron leídos. Algo en esta habitación ya sabe que estuviste aquí.",
      callToAction: "Contáctame luego. Estaré esperando.",
    },
  },
};
