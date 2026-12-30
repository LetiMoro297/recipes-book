/** Whether the user is the owner, can add and can edit: undefined for a visitor. */
export const load = ({ locals }): { isOwner?: boolean; canAdd?: boolean; canEdit?: boolean } => ({
	isOwner: locals.user?.isOwner,
	canAdd: locals.user?.canAdd,
	canEdit: locals.user?.canEdit
});
