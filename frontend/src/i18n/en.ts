export const en = {
  // Landing page
  landing_title_1: "Win the match",
  landing_title_2: "in the draft",
  landing_subtitle:
    "Add the map, the bans and each team's picks. The AI tells you which brawler to choose and why.",
  landing_step_1_title: "Pick your map",
  landing_step_1_desc:
    "Each map favors different brawlers. The AI takes that into account.",
  landing_step_2_title: "Copy the draft",
  landing_step_2_desc: "Add the bans and picks from both teams as they happen.",
  landing_step_3_title: "Ask the AI",
  landing_step_3_desc:
    "Get four options, each with an estimated win rate and the reason behind it.",
  cta_button: "Start a draft",

  // Common
  back_to_home: "Back to Home",
  close: "Close",
  toggle_language: "Switch language",
  not_found_title: "Map not found!",
  not_found_desc: "This draft does not exist in any brawl.",

  // Map selection
  select_map: "Which map are you playing?",
  search_maps: "Search maps...",
  game_mode: "Game mode",
  maps_locked: "Not available yet",
  maps_locked_desc:
    "There is no data for these maps yet, so the AI can't recommend picks.",
  no_maps_found: "No maps found",
  map_count: "{{total}} maps",
  coming_soon: "Coming soon",

  // Draft setup
  side_blue: "Blue",
  side_red: "Red",
  add_ban: "Ban a brawler",
  change_map: "Change map",
  first_pick: "First pick",
  team_blue: "Blue Team",
  team_red: "Red Team",
  bans: "Bans",
  remove_ban: "Remove the ban of {{name}}",

  // Current draft
  undo: "Undo",
  remove_pick: "Remove {{name}} from the draft",
  draft_full_error: "The draft is full: remove a pick first",
  current_draft: "Current Draft",
  reset: "Reset",
  pick_label: "Pick {{number}}",
  max_bans_error: "You can't ban more than 6 brawlers",
  draft_reset: "Draft reset",

  // Brawler list
  brawlers: "Brawlers",
  click_mode: "What a click does",
  mode_pick: "Pick",
  mode_ban: "Ban",
  search_brawlers: "Search brawlers...",
  no_brawlers_found: "No brawlers found",
  sort_by: "Sort by",
  sort_rarity: "Rarity",
  sort_name_az: "A–Z",
  sort_name_za: "Z–A",
  rarity_Common: "Common",
  rarity_Rare: "Rare",
  "rarity_Super Rare": "Super Rare",
  rarity_Epic: "Epic",
  rarity_Mythic: "Mythic",
  rarity_Legendary: "Legendary",
  "rarity_Ultra Legendary": "Ultra Legendary",

  // AI recommendations
  recommend: "Recommend with AI",
  recommend_for: "for {{picks}}",
  poke_skull: "Poke the skull",
  think_map: "Studying {{map}}",
  think_bans: "Bans ruled out: {{total}}",
  think_rivals: "Looking for counters to {{names}}",
  think_allies: "Matching with {{names}}",
  think_compare: "Comparing {{total}} brawlers",
  think_write: "Choosing the best four",
  recommendation_error:
    "The recommendation could not be generated. Try again in a few seconds.",
  ai_recommendations: "AI recommendations",
  daily_limit_error:
    "You've used today's recommendations. Come back tomorrow for more.",
  win_rate: "est. win rate",
  recommendation_unavailable:
    "That recommendation is no longer valid: a brawler is banned or already picked",

  // Sent prompt
  prompt_button: "Prompt",
  prompt_button_label: "See the prompt sent to GPT",
  prompt_title: "What GPT received",
  prompt_desc:
    "The request behind these recommendations. The text is sent in English.",
  prompt_view: "How to show it",
  prompt_formatted: "Formatted",
  prompt_raw: "Raw",
  prompt_map: "The map",
  prompt_turn: "Turn {{number}} of 4",
  prompt_asks_one: "Asked for 1 pick",
  prompt_asks_two: "Asked for 2 picks",
  prompt_walls_yes: "Has indestructible walls",
  prompt_walls_no: "Breakable walls",
  prompt_strategy: "Map strategy",
  prompt_draft: "The draft",
  prompt_allies: "Your team",
  prompt_enemies: "Enemy team",
  prompt_beats: "Beats",
  prompt_loses_to: "Loses to",
  prompt_threats: "Fears",
  prompt_fit_top: "Top",
  prompt_fit_good: "Good",
  prompt_fit_late: "Closer",
  prompt_none: "None yet",
  prompt_response: "What it has to answer",
  prompt_response_options: "{{total}} options, from best to worst, each with:",
  prompt_response_brawlers_one: "1 brawler out of the {{total}} candidates",
  prompt_response_brawlers_two: "2 brawlers out of the {{total}} candidates",
  prompt_response_probability: "Chance of winning, from 0 to 100",
  prompt_response_why: "The reason, in English and in Spanish",
  prompt_instructions: "Its instructions",
  prompt_candidates: "Candidates it can choose ({{total}})",
  prompt_part_instructions: "Instructions",
  prompt_part_input: "Draft data",
  prompt_part_format: "Response format",

  // Turns
  turn_order: "Turn order",
  turn_label: "Turn {{number}}",
  their_turn: "Picking now",
  turn_of_blue: "Blue team's turn",
  turn_of_red: "Red team's turn",
  ready_one: "The AI can recommend pick {{pick}}, the purple slot.",
  ready_two:
    "The AI can recommend picks {{first}} and {{second}}, the purple slots. They come together because they are one turn.",
  midway_title: "Turn half done",
  midway_desc:
    "The AI recommends whole turns, and picks {{first}} and {{second}} are one. Choose pick {{second}} yourself, or remove pick {{first}} to ask.",
  remove_to_ask: "Remove pick {{number}}",
  skipped_title: "Earlier picks missing",
  skipped_desc:
    "Turns go in order. To ask the AI, fill these picks: {{picks}}.",
  complete_desc: "Nothing left to pick. Remove a pick to try something else.",
  picks_one: "pick {{pick}}",
  picks_two: "picks {{first}} and {{second}}",
  options_for: "Options for {{picks}}",
  thinking_about: "Thinking about {{picks}}",
  missing_slot: "Missing",
  ai_badge: "AI",
  ai_slot: "The AI can recommend this pick",

  // Draft completion
  back_to_draft: "Back to the draft",
  draft_completed: "Draft completed",
  good_luck: "Good luck in your match!",

  // Help
  help: "Help",
  help_title: "How does BrawlGPT work?",
  help_ai_desc:
    "BrawlGPT uses an artificial intelligence model (OpenAI GPT) to analyze your draft and generate optimal pick recommendations in real-time.",
  help_steps: "How to use it",
  help_step_map: "Select a map",
  help_step_map_desc:
    "Recommendations are based on the most effective brawlers for that specific map.",
  help_step_team: "Choose who picks first",
  help_step_team_desc:
    "Decide whether the blue or red team will make the first pick.",
  help_step_ban: "Ban brawlers (optional)",
  help_step_ban_desc:
    "You can ban up to 6 brawlers that won't be available for selection.",
  help_step_simulate: "Simulate the current draft",
  help_step_simulate_desc:
    "Select brawlers for both teams following the indicated draft order.",
  help_step_generate: "Ask for a recommendation",
  help_step_generate_desc:
    "The purple slots are the ones the AI will recommend. Press “Recommend with AI” as the turn starts.",
  help_controls: "Controls",
  help_control_left_click: "Click",
  help_control_left_click_desc:
    "Add a brawler to the draft. Click it again to remove it.",
  help_control_right_click: "Ban",
  help_control_right_click_desc:
    "Switch the list to Ban, or right-click a brawler. Do it again to remove the ban.",
  help_control_drag: "Drag and Drop",
  help_control_drag_desc:
    "Drag a pick onto another to swap them, or onto the trash button to remove it. On a phone, hold it for a moment first.",
  help_control_recommendations: "Recommendations",
  help_control_recommendations_desc:
    "Click one to add it to the draft. You can switch to another afterwards.",
  help_phases: "Draft turns",
  help_phase_1: "The starting team chooses pick 1",
  help_phase_2: "The other team chooses picks 2 and 3",
  help_phase_3: "The first team chooses picks 4 and 5",
  help_phase_4: "The other team closes with pick 6",
  help_tips: "Good to know",
  help_tip_percentage:
    "The win rate is an estimate by the AI based on the draft, not a real statistic.",
  help_tip_reset:
    "If you reset the draft by mistake, you can undo it from the notice.",
  help_tip_experiment:
    "Experiment with different scenarios to better understand counterpick strategies.",

  // Footer
  footer_developer: "Made by Víctor Díez",
  footer_contact: "Contact",
  footer_disclaimer:
    "Free fan-made tool. BrawlGPT is not affiliated with or endorsed by Supercell.",
};

export type Translations = typeof en;
