/** Whether the user is the owner and whether they can add: undefined for a visitor. */
export const load = ({ locals }): { isOwner?: boolean; canAdd?: boolean } => ({
	isOwner: locals.user?.isOwner,
	canAdd: locals.user?.canAdd
});
