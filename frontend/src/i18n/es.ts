import type { Translations } from "./en";

export const es: Translations = {
  // Landing page
  landing_subtitle_1:
    "Una IA avanzada analiza tu draft y te dice la mejor elección en tiempo real.",
  landing_subtitle_2:
    "Simula selecciones, realiza baneos y obtén los mejores picks para cada partida.",
  landing_step_1_title: "Configura tu draft",
  landing_step_1_desc: "Selecciona tu mapa y equipo para comenzar.",
  landing_step_2_title: "Banea acorde a tu partida",
  landing_step_2_desc:
    "Elimina hasta 6 brawlers del pool para adaptar las estrategias.",
  landing_step_3_title: "Obtén el mejor pick según la IA",
  landing_step_3_desc: "La IA te dará los mejores picks posibles en segundos.",
  cta_button: "Probar BrawlGPT",

  // Common
  back_to_home: "Volver al inicio",
  close: "Cerrar",
  toggle_theme: "Cambiar tema",
  toggle_language: "Cambiar idioma",
  not_found_title: "¡Mapa no encontrado!",
  not_found_desc: "Este draft no existe en ningún brawl.",

  // Map selection
  select_map_first: "Primero selecciona un mapa",
  search: "Buscar...",
  all_modes: "Todos los modos",
  no_maps_found: "No se encontraron mapas",
  locked: "Bloqueado",

  // Draft setup
  battle_setup: "Preparación",
  phase_label: "Fase {{number}}",
  map: "Mapa",
  change_map: "Cambiar mapa",
  first_pick: "Primer pick",
  who_picks_first: "¿Quién empieza eligiendo?",
  team_blue: "Equipo azul",
  team_red: "Equipo rojo",
  bans: "Baneos",
  banned_brawlers: "Brawlers baneados",
  search_to_ban: "Buscar para banear...",
  no_banned_brawlers: "No hay brawlers baneados",
  remove_ban: "Quitar el baneo de {{name}}",

  // Current draft
  current_draft: "Draft actual",
  reset: "Reiniciar",
  select: "Selecciona",
  pick_label: "Pick {{number}}",
  generate_best_option: "Buscar la mejor opción",
  generate_phase_1: "Buscar la mejor opción para la primera fase (PRIMER PICK)",
  generate_phase_2: "Buscar las mejores opciones para la segunda fase",
  generate_phase_3: "Buscar las mejores opciones para la tercera fase",
  generate_phase_4: "Buscar la mejor opción para la última fase (ÚLTIMO PICK)",
  select_pick: "Selecciona el brawler para el pick {{number}}",
  missing_picks: "Orden de picks incorrecto. Faltan: {{picks}}",
  brawler_removed: "{{name}} eliminado del draft",
  brawler_banned: "{{name}} baneado",
  brawler_unbanned: "Baneo de {{name}} eliminado",
  max_bans_error: "No puedes banear más de 6 brawlers",
  max_picks_error: "No puedes seleccionar más de 5 brawlers",
  draft_reset: "Draft reiniciado",

  // Brawler list
  select_brawlers: "Seleccionar brawlers",
  search_brawlers: "Buscar brawlers...",
  no_brawlers_found: "No se encontraron brawlers",
  sort_by: "Ordenar por",
  sort_rarity: "Por rareza",
  sort_name_az: "Nombre (A-Z)",
  sort_name_za: "Nombre (Z-A)",
  rarity_Common: "Común",
  rarity_Rare: "Raro",
  "rarity_Super Rare": "Super raro",
  rarity_Epic: "Épico",
  rarity_Mythic: "Mítico",
  rarity_Legendary: "Legendario",

  // AI recommendations
  ai_recommendations: "Recomendaciones de la IA",
  toggle_recommendations: "Mostrar u ocultar las recomendaciones",
  phase_top: "Fase {{phase}} · Top {{total}}",
  generating_ai_recommendation:
    "Analizando draft y generando recomendaciones...",
  this_might_take_a_moment: "Esto puede tardar un momento",
  error_generating_recommendation:
    "Error al buscar la recomendación. Inténtalo de nuevo.",
  daily_limit_error: "Límite diario alcanzado. Vuelve mañana.",
  best_pick: "Mejor pick",
  best_combination: "Mejores picks",
  win_rate: "Victoria",
  recommendation_unavailable:
    "Esa recomendación ya no es válida: hay un brawler baneado o ya elegido",

  // Draft completion
  draft_completed: "¡Draft completado!",
  draft_completion_message: "Aquí está el draft final.",
  good_luck: "¡Buena suerte en tu partida!",

  // Help
  help: "Ayuda",
  help_title: "¿Cómo funciona BrawlGPT?",
  help_subtitle: "Una guía completa para utilizar el simulador de draft con IA",
  help_ai: "Inteligencia Artificial avanzada",
  help_ai_desc:
    "BrawlGPT utiliza un modelo de inteligencia artificial (GPT de OpenAI) para analizar tu draft y generar recomendaciones de picks óptimos en tiempo real.",
  help_steps: "Uso básico",
  help_step_map: "Selecciona un mapa",
  help_step_map_desc:
    "Las recomendaciones se basan en los brawlers más efectivos para ese mapa.",
  help_step_team: "Elige quién empieza",
  help_step_team_desc:
    "Decide si el equipo azul o rojo realizará el primer pick.",
  help_step_ban: "Banea brawlers (opcional)",
  help_step_ban_desc:
    "Puedes banear hasta 6 brawlers que no estarán disponibles para la selección.",
  help_step_simulate: "Simula el draft actual",
  help_step_simulate_desc:
    "Selecciona brawlers para ambos equipos siguiendo el orden de draft.",
  help_step_generate: "Genera recomendaciones",
  help_step_generate_desc:
    "Pulsa el botón dorado para que la IA analice el draft actual.",
  help_controls: "Controles interactivos",
  help_control_left_click: "Clic izquierdo",
  help_control_left_click_desc:
    "Añade un brawler al draft. Con otro clic, lo quitas.",
  help_control_right_click: "Clic derecho",
  help_control_right_click_desc:
    "Banea un brawler para que no esté disponible en el draft, o quítale el baneo.",
  help_control_drag: "Arrastrar y soltar",
  help_control_drag_desc:
    "Arrastra brawlers para reorganizarlos o a la papelera para eliminarlos.",
  help_control_recommendations: "Recomendaciones IA",
  help_control_recommendations_desc:
    "El panel de recomendaciones puede contraerse o expandirse.",
  help_phases: "Fases del draft",
  help_phase_1: "Recomendación para el primer pick",
  help_phase_2: "Mejores combinaciones para los picks 2 y 3",
  help_phase_3: "Mejores combinaciones para los picks 4 y 5",
  help_phase_4: "Recomendación para el último pick",
  help_tips: "Consejos Pro",
  help_tip_percentage:
    "El porcentaje de victoria es una estimación de la IA a partir del draft, no una estadística real.",
  help_tip_medals:
    "El oro, la plata y el bronce destacan las tres mejores opciones.",
  help_tip_apply:
    "¡Haz clic en cualquier recomendación para aplicarla automáticamente!",
  help_tip_reset: "Usa la papelera para reiniciar el draft completamente.",
  help_tip_experiment:
    "Experimenta con diferentes escenarios para entender mejor las estrategias.",

  // Footer
  footer_copyright:
    "© 2025 BrawlGPT - Herramienta sin fines comerciales, creada por fans.",
  footer_developer: "Desarrollado por <strong>Víctor Díez</strong>",
  footer_contact: "Contacto",
  footer_github: "Disponible en GitHub",
  footer_disclaimer:
    "BrawlGPT no es una herramienta oficial de Supercell ni está afiliada con ellos.",
};
