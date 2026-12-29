export const en = {
  // Landing page
  landing_subtitle_1:
    "Advanced AI analyzes your draft and recommends the best strategy in real-time.",
  landing_subtitle_2:
    "Simulate selections, perform bans, and get optimal picks for each match.",
  landing_step_1_title: "Configure Your Draft",
  landing_step_1_desc: "Select your map and team to get started.",
  landing_step_2_title: "Ban Strategically",
  landing_step_2_desc:
    "Remove up to 6 brawlers from the pool to refine your strategies.",
  landing_step_3_title: "Get AI Recommendations",
  landing_step_3_desc: "Receive optimal pick recommendations in seconds.",
  cta_button: "Try BrawlGPT",

  // Common
  back_to_home: "Back to Home",
  close: "Close",
  toggle_theme: "Toggle theme",
  toggle_language: "Switch language",
  not_found_title: "Map not found!",
  not_found_desc: "This draft does not exist in any brawl.",

  // Map selection
  select_map_first: "Select a map first",
  search: "Search...",
  all_modes: "All Modes",
  no_maps_found: "No maps found",
  locked: "Locked",

  // Draft setup
  battle_setup: "Battle Setup",
  phase_label: "Phase {{number}}",
  map: "Map",
  change_map: "Change map",
  first_pick: "First Pick",
  who_picks_first: "Who picks first?",
  team_blue: "Blue Team",
  team_red: "Red Team",
  bans: "Bans",
  banned_brawlers: "Banned Brawlers",
  search_to_ban: "Search to ban...",
  no_banned_brawlers: "No banned brawlers",
  remove_ban: "Remove the ban of {{name}}",

  // Current draft
  current_draft: "Current Draft",
  reset: "Reset",
  select: "Select",
  pick_label: "Pick {{number}}",
  generate_best_option: "Generate Best Option",
  generate_phase_1: "Generate the best option for the first phase (FIRST PICK)",
  generate_phase_2: "Generate the best option for the second phase",
  generate_phase_3: "Generate the best option for the third phase",
  generate_phase_4: "Generate the best option for the last phase (LAST PICK)",
  select_pick: "Select the brawler for pick {{number}}",
  missing_picks: "Incorrect pick order. Missing: {{picks}}",
  brawler_removed: "{{name}} removed from the draft",
  brawler_banned: "{{name}} banned",
  brawler_unbanned: "Ban of {{name}} removed",
  max_bans_error: "You can't ban more than 6 brawlers",
  max_picks_error: "You can't select more than 5 brawlers",
  draft_reset: "Draft reset",

  // Brawler list
  select_brawlers: "Select Brawlers",
  search_brawlers: "Search brawlers...",
  no_brawlers_found: "No brawlers found",
  sort_by: "Sort by",
  sort_rarity: "By rarity",
  sort_name_az: "Name (A-Z)",
  sort_name_za: "Name (Z-A)",
  rarity_Common: "Common",
  rarity_Rare: "Rare",
  "rarity_Super Rare": "Super Rare",
  rarity_Epic: "Epic",
  rarity_Mythic: "Mythic",
  rarity_Legendary: "Legendary",

  // AI recommendations
  ai_recommendations: "AI Recommendations",
  toggle_recommendations: "Show or hide the recommendations",
  phase_top: "Phase {{phase}} · Top {{total}}",
  generating_ai_recommendation:
    "Analyzing draft and generating recommendations...",
  this_might_take_a_moment: "This might take a moment",
  error_generating_recommendation:
    "Error generating the recommendation. Try again.",
  daily_limit_error: "Daily limit reached. Come back tomorrow.",
  best_pick: "Best Pick",
  best_combination: "Best Combination",
  win_rate: "Win rate",
  recommendation_unavailable:
    "That recommendation is no longer valid: a brawler is banned or already picked",

  // Draft completion
  draft_completed: "Draft Completed!",
  draft_completion_message:
    "Here's the final draft configuration for your match.",
  good_luck: "Good luck in your match!",

  // Help
  help: "Help",
  help_title: "How does BrawlGPT work?",
  help_subtitle: "A complete guide to using the AI-powered draft simulator",
  help_ai: "Advanced Artificial Intelligence",
  help_ai_desc:
    "BrawlGPT uses an artificial intelligence model (OpenAI GPT) to analyze your draft and generate optimal pick recommendations in real-time.",
  help_steps: "Basic Usage",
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
  help_step_generate: "Generate recommendations",
  help_step_generate_desc:
    "Press the golden button to have the AI analyze the current draft.",
  help_controls: "Interactive Controls",
  help_control_left_click: "Left Click",
  help_control_left_click_desc:
    "Add a brawler to the draft. Click it again to remove it.",
  help_control_right_click: "Right Click",
  help_control_right_click_desc:
    "Ban a brawler so it's not available in the draft, or remove its ban.",
  help_control_drag: "Drag and Drop",
  help_control_drag_desc:
    "Drag brawlers within the draft to rearrange them or to the trash can to remove them.",
  help_control_recommendations: "AI Recommendations",
  help_control_recommendations_desc:
    "The recommendations panel can be collapsed or expanded.",
  help_phases: "Draft Phases",
  help_phase_1: "Recommendation for the first pick",
  help_phase_2: "Best combinations for picks 2 and 3",
  help_phase_3: "Best combinations for picks 4 and 5",
  help_phase_4: "Recommendation for the last pick",
  help_tips: "Pro Tips",
  help_tip_percentage:
    "The win rate is an estimate by the AI based on the draft, not a real statistic.",
  help_tip_medals:
    "Gold, silver, and bronze highlight the top three recommended options.",
  help_tip_apply:
    "Click on any AI recommendation to automatically apply it to your draft!",
  help_tip_reset: "Use the trash can to reset the draft completely.",
  help_tip_experiment:
    "Experiment with different scenarios to better understand counterpick strategies.",

  // Footer
  footer_copyright:
    "© 2025 BrawlGPT - Fan-made tool for non-commercial purposes.",
  footer_developer: "Developed by <strong>Víctor Díez</strong>",
  footer_contact: "Contact",
  footer_github: "Available on GitHub",
  footer_disclaimer:
    "BrawlGPT is not an official Supercell tool and is not affiliated with them in any way.",
};

export type Translations = typeof en;
