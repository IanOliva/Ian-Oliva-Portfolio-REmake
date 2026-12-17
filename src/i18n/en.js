export default {
  language: { label: "Language" },
  quality: { label: "Quality", high: "High", low: "Low" },
  settings: { label: "Settings", language: "Language", graphics: "Graphics", flashlight: "Flashlight", sound: "Sound" },
  flashlight: { label: "Flashlight", toggle: "Turn the flashlight on or off", on: "On", off: "Off" },
  sound: { label: "Sound", toggle: "Turn the ambient sound on or off", on: "On", off: "Muted" },
   intro: {
    title: "WELCOME",
    subtitle: "A presentation with a survival horror aesthetic.",
    loadingScene: "LOADING SCENE...",
    ready: "Scene ready. You can continue now.",
    continue: "CONTINUE",
    entering: "ENTERING...",
  },
  nav: {
    label: "Sections",
    hero: "Home",
    about: "About me",
    projects: "Projects",
    contact: "Contact",
    ending: "Open the door",
    endingLocked: "Examine the door",
  },

  objects: {
    hero: "View my introduction",
    about: "Read about me",
    projects: "See my projects",
    contact: "Get in touch",
    links: "View my links",
  },
  // Título del modal. La clave es la sección activa.
  sections: {
    hero: "Introduction",
    about: "About me",
    projects: "Projects",
    skills: "Technical Skills",
    contact: "Contact",
    ending: "End of file",
  },
  prompt: { action: "Click", keyboardAction: "Enter" },
  modal: { close: "Close" },
  loading: {
    label: "Loading the room",
    hint: "The first visit takes longer because the 3D models are downloaded.",
    error: "The room could not be loaded. Check your connection and try again.",
    retry: "Reload",
  },
  exploration: {
    label: "FILES REVIEWED",
    doorReady: "Something moved behind the door.",
    goToDoor: "Go to the door",
  },
  narrator: {
    locked: "I can't go this way yet.",
    board: {
      arrive: "Someone put this board together. Every photo seems to hide something.",
      ian: "That face looks familiar. Someone circled it in red ink.",
      map: "It seems to be Argentina. The red circle lands near Buenos Aires.",
      cudi: "A building with the letters CUDI. The photo is dated 2021.",
      utn: "A classic façade, with trees along the sidewalk. Marked 2024.",
      jala: "Huge letters: Jalasoft. 2026. The most recent one of them all.",
      dossier: "A file tied to that face with red string. Click to open it.",
    },
  },
  inspect: {
    label: "Examine the board",
    title: "EXAMINING",
    exit: "Back",
    open: "Click to open",
    items: {
      ian: "Portrait",
      map: "Map",
      cudi: "Polaroid 2021",
      utn: "Polaroid 2024",
      jala: "Polaroid 2026",
      dossier: "File",
    },
  },
  // Section content. Curly braces {like this} mark highlighted text.
  content: {
    hero: {
      file: "CLASSIFIED FILE",
      subject: "SUBJECT",
      dossier:
        "{[}Classified file{]}: Developer specialized in {web development}. Status: {active}. Mission: build intuitive, efficient digital experiences. Last seen at advanced training facilities for {Software Engineering}.",
      objectiveLabel: "OBJECTIVE",
      objective:
        "Explore the room. Every object holds a file: point at it and click, or use the top menu to jump straight to it.",
    },
    about: {
      title: "About me",
      profile:
        "Profile focused on modern [web development]. Shows the ability to turn ideas into stable, usable prototypes. Keeps a continuous routine of improvement, learning and process refinement.",
      records:
        "Internal records indicate that the subject employs [advanced technologies].",
      contactCta: "Contact me",
      cvCta: "View CV",
      technologies: "Technologies",
    },
    projects: {
      title: "Featured Projects",
      intro: "Here are some of my featured projects:",
      viewProject: "View project",
      previous: "Previous project",
      next: "Next project",
    },
    technical: {
      eyebrow: "TECHNICAL DATABASE // IO-01",
      title: "TECHNICAL PROFILE",
      intro:
        "Technical analysis of current programming knowledge, development tools and systems experience.",
      selected: "SELECTED TECHNOLOGY",
      proficiency: "PROFICIENCY",
      knowledge:
        "Technical knowledge acquired through academic training, personal projects and practical development experience.",
      educationTitle: "EDUCATION",
    },
    contact: {
      title: "Contact",
      intro:
        "Do you have a project in mind or want to collaborate? Don't hesitate to contact me. I'm always open to discussing new opportunities.",
      infoTitle: "Contact information",
      location: "Location",
      connect: "Connect with me",
      formTitle: "Send a message",
      name: "Your name",
      email: "Your email",
      message: "Your message",
      messagePlaceholder: "Write your message...",
      send: "Send",
      sending: "Sending...",
      success: "✅ Message sent successfully!",
      error: "❌ Failed to send the message:",
    },
      ending: {
      eyebrow: "FINAL FILE // IO-01",
      time: "TIME IN THE ROOM",
      message: "All the files have been read. Something in this room already knows you were here.",
      callToAction: "Contact me later. I'll be waiting.",
    },
  },
};
