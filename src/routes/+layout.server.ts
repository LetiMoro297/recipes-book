/** Whether the user is the owner: undefined for a visitor. */
export const load = ({ locals }): { isOwner?: boolean } => ({ isOwner: locals.user?.isOwner });
