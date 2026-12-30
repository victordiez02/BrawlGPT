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
    "Get five options, each with an estimated win rate and the reason behind it.",
  cta_button: "Start a draft",

  // Common
  back_to_home: "Back to Home",
  close: "Close",
  toggle_theme: "Toggle theme",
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
  all_modes: "All Modes",
  no_maps_found: "No maps found",

  // Draft setup
  side_blue: "Blue",
  side_red: "Red",
  add_ban: "Ban a brawler",
  phase_label: "Phase {{number}}",
  change_map: "Change map",
  first_pick: "First pick",
  team_blue: "Blue Team",
  team_red: "Red Team",
  bans: "Bans",
  remove_ban: "Remove the ban of {{name}}",

  // Current draft
  undo: "Undo",
  ai_pick: "AI pick",
  remove_pick: "Remove {{name}} from the draft",
  last_pick_error: "The AI chooses the last pick: ask for a recommendation",
  draft_full_error: "The draft is full: remove a pick first",
  current_draft: "Current Draft",
  reset: "Reset",
  select: "Select",
  pick_label: "Pick {{number}}",
  select_pick: "Add pick {{number}} to continue",
  missing_picks: "Fill the skipped picks first: {{picks}}",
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

  // AI recommendations
  recommend: "Recommend picks",
  recommend_phase_1: "Recommend pick 1",
  recommend_phase_2: "Recommend picks 2 and 3",
  recommend_phase_3: "Recommend picks 4 and 5",
  recommend_phase_4: "Recommend the last pick",
  ai_idle:
    "The AI will look at the map, the bans and the picks so far, and suggest five options.",
  think_map: "Studying {{map}}",
  think_bans: "Bans ruled out: {{total}}",
  think_rivals: "Looking for counters to {{names}}",
  think_allies: "Matching with {{names}}",
  think_compare: "Comparing {{total}} brawlers",
  think_write: "Choosing the best five",
  apply_hint: "Phase {{phase}}. Click an option to add it to the draft.",
  recommendation_error:
    "The recommendation could not be generated. Try again in a few seconds.",
  ai_recommendations: "AI recommendations",
  daily_limit_error:
    "You've used today's recommendations. Come back tomorrow for more.",
  win_rate: "est. win rate",
  recommendation_unavailable:
    "That recommendation is no longer valid: a brawler is banned or already picked",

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
    "Press the golden button and the AI will analyze the current draft.",
  help_controls: "Controls",
  help_control_left_click: "Click",
  help_control_left_click_desc:
    "Add a brawler to the draft. Click it again to remove it.",
  help_control_right_click: "Ban",
  help_control_right_click_desc:
    "Switch the list to Ban, or right-click a brawler. Do it again to remove the ban.",
  help_control_drag: "Drag and Drop",
  help_control_drag_desc:
    "Drag a pick onto another to swap them, or onto Reset to remove it.",
  help_control_recommendations: "Recommendations",
  help_control_recommendations_desc:
    "Click one to add it to the draft. You can switch to another afterwards.",
  help_phases: "Draft Phases",
  help_phase_1: "Recommendation for the first pick",
  help_phase_2: "Best combinations for picks 2 and 3",
  help_phase_3: "Best combinations for picks 4 and 5",
  help_phase_4: "Recommendation for the last pick",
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
