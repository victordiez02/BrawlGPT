import type { Translations } from "./en";

export const es: Translations = {
  // Landing page
  landing_title_1: "Gana la partida",
  landing_title_2: "desde el draft",
  landing_subtitle:
    "Añade el mapa, los baneos y los picks de cada equipo. La IA te dice qué brawler elegir y por qué.",
  landing_step_1_title: "Elige el mapa",
  landing_step_1_desc:
    "Cada mapa favorece a unos brawlers. La IA lo tiene en cuenta.",
  landing_step_2_title: "Copia el draft",
  landing_step_2_desc:
    "Añade los baneos y los picks de los dos equipos según salgan.",
  landing_step_3_title: "Pregunta a la IA",
  landing_step_3_desc:
    "Recibes cinco opciones, cada una con su victoria estimada y el porqué.",
  cta_button: "Empezar un draft",

  // Common
  back_to_home: "Volver al inicio",
  close: "Cerrar",
  toggle_language: "Cambiar idioma",
  not_found_title: "¡Mapa no encontrado!",
  not_found_desc: "Este draft no existe en ningún brawl.",

  // Map selection
  select_map: "¿En qué mapa juegas?",
  search_maps: "Buscar mapas...",
  game_mode: "Modo de juego",
  maps_locked: "Aún no disponibles",
  maps_locked_desc:
    "Todavía no hay datos de estos mapas, así que la IA no puede recomendar picks.",
  all_modes: "Todos los modos",
  no_maps_found: "No se encontraron mapas",

  // Draft setup
  side_blue: "Azul",
  side_red: "Rojo",
  add_ban: "Banear un brawler",
  phase_label: "Fase {{number}}",
  change_map: "Cambiar mapa",
  first_pick: "Empieza",
  team_blue: "Equipo azul",
  team_red: "Equipo rojo",
  bans: "Baneos",
  remove_ban: "Quitar el baneo de {{name}}",

  // Current draft
  undo: "Deshacer",
  ai_pick: "Pick de la IA",
  remove_pick: "Quitar a {{name}} del draft",
  last_pick_error: "El último pick lo elige la IA: pide una recomendación",
  draft_full_error: "El draft está completo: quita antes un pick",
  current_draft: "Draft actual",
  reset: "Reiniciar",
  select: "Elegir",
  pick_label: "Pick {{number}}",
  select_pick: "Añade el pick {{number}} para continuar",
  missing_picks: "Rellena antes los picks que faltan: {{picks}}",
  max_bans_error: "No puedes banear más de 6 brawlers",
  draft_reset: "Draft reiniciado",

  // Brawler list
  brawlers: "Brawlers",
  click_mode: "Qué hace el clic",
  mode_pick: "Elegir",
  mode_ban: "Banear",
  search_brawlers: "Buscar brawlers...",
  no_brawlers_found: "No se encontraron brawlers",
  sort_by: "Ordenar por",
  sort_rarity: "Rareza",
  sort_name_az: "A–Z",
  sort_name_za: "Z–A",
  rarity_Common: "Común",
  rarity_Rare: "Raro",
  "rarity_Super Rare": "Super raro",
  rarity_Epic: "Épico",
  rarity_Mythic: "Mítico",
  rarity_Legendary: "Legendario",

  // AI recommendations
  recommend: "Recomendar picks",
  recommend_phase_1: "Recomendar pick 1",
  recommend_phase_2: "Recomendar picks 2 y 3",
  recommend_phase_3: "Recomendar picks 4 y 5",
  recommend_phase_4: "Recomendar el último pick",
  poke_skull: "Molestar a la calavera",
  ai_idle:
    "La IA mirará el mapa, los baneos y los picks que haya, y propondrá cinco opciones.",
  think_map: "Estudiando {{map}}",
  think_bans: "Baneos descartados: {{total}}",
  think_rivals: "Buscando cómo frenar a {{names}}",
  think_allies: "Buscando sinergia con {{names}}",
  think_compare: "Comparando {{total}} brawlers",
  think_write: "Eligiendo las cinco mejores",
  apply_hint: "Fase {{phase}}. Pulsa una opción para llevarla al draft.",
  recommendation_error:
    "No se ha podido generar la recomendación. Vuelve a intentarlo en unos segundos.",
  ai_recommendations: "La IA recomienda",
  daily_limit_error:
    "Has gastado las recomendaciones de hoy. Mañana tendrás más.",
  win_rate: "victoria est.",
  recommendation_unavailable:
    "Esa recomendación ya no es válida: hay un brawler baneado o ya elegido",

  // Draft completion
  back_to_draft: "Volver al draft",
  draft_completed: "Draft completado",
  good_luck: "¡Buena suerte en tu partida!",

  // Help
  help: "Ayuda",
  help_title: "¿Cómo funciona BrawlGPT?",
  help_ai_desc:
    "BrawlGPT utiliza un modelo de inteligencia artificial (GPT de OpenAI) para analizar tu draft y generar recomendaciones de picks óptimos en tiempo real.",
  help_steps: "Cómo se usa",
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
  help_step_generate: "Pide una recomendación",
  help_step_generate_desc:
    "Pulsa el botón dorado y la IA analizará el draft actual.",
  help_controls: "Controles",
  help_control_left_click: "Clic",
  help_control_left_click_desc:
    "Añade un brawler al draft. Con otro clic, lo quitas.",
  help_control_right_click: "Banear",
  help_control_right_click_desc:
    "Cambia la lista a Banear o haz clic derecho en un brawler. Repítelo para quitar el baneo.",
  help_control_drag: "Arrastrar y soltar",
  help_control_drag_desc:
    "Arrastra un pick sobre otro para intercambiarlos, o sobre Reiniciar para quitarlo.",
  help_control_recommendations: "Recomendaciones",
  help_control_recommendations_desc:
    "Pulsa una para llevarla al draft. Después puedes cambiarla por otra.",
  help_phases: "Fases del draft",
  help_phase_1: "Recomendación para el primer pick",
  help_phase_2: "Mejores combinaciones para los picks 2 y 3",
  help_phase_3: "Mejores combinaciones para los picks 4 y 5",
  help_phase_4: "Recomendación para el último pick",
  help_tips: "Conviene saber",
  help_tip_percentage:
    "El porcentaje de victoria es una estimación de la IA a partir del draft, no una estadística real.",
  help_tip_reset:
    "Si reinicias el draft sin querer, puedes deshacerlo desde el aviso.",
  help_tip_experiment:
    "Experimenta con diferentes escenarios para entender mejor las estrategias.",

  // Footer
  footer_developer: "Hecho por Víctor Díez",
  footer_contact: "Contacto",
  footer_disclaimer:
    "Herramienta gratuita hecha por un fan. BrawlGPT no está afiliada a Supercell ni cuenta con su respaldo.",
};
