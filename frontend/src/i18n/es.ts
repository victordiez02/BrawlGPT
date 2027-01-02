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
    "Recibes cuatro opciones, cada una con su victoria estimada y el porqué.",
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
  no_maps_found: "No se encontraron mapas",
  map_count: "{{total}} mapas",
  coming_soon: "Pronto",

  // Draft setup
  side_blue: "Azul",
  side_red: "Rojo",
  add_ban: "Banear un brawler",
  change_map: "Cambiar mapa",
  first_pick: "Empieza",
  team_blue: "Equipo azul",
  team_red: "Equipo rojo",
  bans: "Baneos",
  remove_ban: "Quitar el baneo de {{name}}",

  // Current draft
  undo: "Deshacer",
  remove_pick: "Quitar a {{name}} del draft",
  draft_full_error: "El draft está completo: quita antes un pick",
  current_draft: "Draft actual",
  reset: "Reiniciar",
  pick_label: "Pick {{number}}",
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
  "rarity_Ultra Legendary": "Ultralegendario",

  // AI recommendations
  recommend: "Recomendar con IA",
  recommend_for: "para {{picks}}",
  poke_skull: "Molestar a la calavera",
  think_map: "Estudiando {{map}}",
  think_bans: "Baneos descartados: {{total}}",
  think_rivals: "Buscando cómo frenar a {{names}}",
  think_allies: "Buscando sinergia con {{names}}",
  think_compare: "Comparando {{total}} brawlers",
  think_write: "Eligiendo las cuatro mejores",
  recommendation_error:
    "No se ha podido generar la recomendación. Vuelve a intentarlo en unos segundos.",
  ai_recommendations: "La IA recomienda",
  daily_limit_error:
    "Has gastado las recomendaciones de hoy. Mañana tendrás más.",
  win_rate: "victoria est.",
  recommendation_unavailable:
    "Esa recomendación ya no es válida: hay un brawler baneado o ya elegido",

  // Sent prompt
  prompt_button: "Prompt",
  prompt_button_label: "Ver el prompt enviado a GPT",
  prompt_title: "Lo que ha recibido GPT",
  prompt_desc:
    "La petición de estas recomendaciones. El texto se envía en inglés.",
  prompt_view: "Cómo mostrarlo",
  prompt_formatted: "Con formato",
  prompt_raw: "Tal cual",
  prompt_map: "El mapa",
  prompt_turn: "Turno {{number}} de 4",
  prompt_asks_one: "Se le pide 1 pick",
  prompt_asks_two: "Se le piden 2 picks",
  prompt_walls_yes: "Con muros indestructibles",
  prompt_walls_no: "Muros rompibles",
  prompt_strategy: "Estrategia del mapa",
  prompt_draft: "El draft",
  prompt_allies: "Tu equipo",
  prompt_enemies: "Equipo rival",
  prompt_beats: "Gana a",
  prompt_loses_to: "Pierde con",
  prompt_threats: "Teme a",
  prompt_fit_top: "Top",
  prompt_fit_good: "Bueno",
  prompt_fit_late: "Para cerrar",
  prompt_none: "Ninguno todavía",
  prompt_response: "Qué tiene que responder",
  prompt_response_options: "{{total}} opciones, de mejor a peor, cada una con:",
  prompt_response_brawlers_one: "1 brawler de los {{total}} candidatos",
  prompt_response_brawlers_two: "2 brawlers de los {{total}} candidatos",
  prompt_response_probability: "Probabilidad de ganar, de 0 a 100",
  prompt_response_why: "El porqué, en inglés y en español",
  prompt_instructions: "Sus instrucciones",
  prompt_candidates: "Candidatos que puede elegir ({{total}})",
  prompt_part_instructions: "Instrucciones",
  prompt_part_input: "Datos del draft",
  prompt_part_format: "Formato de la respuesta",

  // Turns
  turn_order: "Orden de turnos",
  turn_label: "Turno {{number}}",
  their_turn: "Le toca",
  turn_of_blue: "Turno del equipo azul",
  turn_of_red: "Turno del equipo rojo",
  ready_one: "La IA puede recomendarte el pick {{pick}}, la casilla morada.",
  ready_two:
    "La IA puede recomendarte los picks {{first}} y {{second}}, las casillas moradas. Van juntos porque son el mismo turno.",
  midway_title: "Turno a medias",
  midway_desc:
    "La IA recomienda turnos enteros, y los picks {{first}} y {{second}} son el mismo. Elige el {{second}} a mano o quita el {{first}} para preguntarle.",
  remove_to_ask: "Quitar el pick {{number}}",
  skipped_title: "Faltan picks antes",
  skipped_desc:
    "Los turnos van en orden. Para preguntar a la IA, rellena estos picks: {{picks}}.",
  complete_desc:
    "No queda nada por elegir. Quita un pick para probar otra cosa.",
  picks_one: "el pick {{pick}}",
  picks_two: "los picks {{first}} y {{second}}",
  options_for: "Opciones para {{picks}}",
  thinking_about: "Pensando {{picks}}",
  missing_slot: "Falta",
  ai_badge: "IA",
  ai_slot: "La IA puede recomendar este pick",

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
    "Las casillas moradas son las que la IA va a recomendar. Pulsa «Recomendar con IA» al empezar el turno.",
  help_controls: "Controles",
  help_control_left_click: "Clic",
  help_control_left_click_desc:
    "Añade un brawler al draft. Con otro clic, lo quitas.",
  help_control_right_click: "Banear",
  help_control_right_click_desc:
    "Cambia la lista a Banear o haz clic derecho en un brawler. Repítelo para quitar el baneo.",
  help_control_drag: "Arrastrar y soltar",
  help_control_drag_desc:
    "Arrastra un pick sobre otro para intercambiarlos, o sobre la papelera para quitarlo. En móvil, mantenlo pulsado un momento antes.",
  help_control_recommendations: "Recomendaciones",
  help_control_recommendations_desc:
    "Pulsa una para llevarla al draft. Después puedes cambiarla por otra.",
  help_phases: "Turnos del draft",
  help_phase_1: "El equipo que empieza elige el pick 1",
  help_phase_2: "El otro equipo elige los picks 2 y 3",
  help_phase_3: "El primer equipo elige los picks 4 y 5",
  help_phase_4: "El otro equipo cierra con el pick 6",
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
