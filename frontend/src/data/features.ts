/**
 * Rights / grievance form and "my account data" pages. The deploy switches them on for staging;
 * the live site gets them once Legal has approved the wording (see .github/workflows/deploy.yml).
 */
export const PRIVACY_TOOLS: boolean = import.meta.env.DEV || import.meta.env.VITE_PRIVACY_TOOLS === 'true'
export const RIGHTS_PATH = '/rights-and-grievance'
export const SUBPROCESSORS_PATH = '/sub-processors'

/** The Global (international) office is hidden for now. Change to true to show its card, tab and page again. */
export const SHOW_GLOBAL_OFFICE: boolean = false
