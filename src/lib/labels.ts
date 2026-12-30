import type { EntrySource } from './add-content/new-entries.ts';
import type { Allergen, Cost, CountryCode, Diet } from './content-codes.ts';
import type { Level } from './content-codes.ts';

/** The lowercase masculine or feminine label of a diet; `undefined` for `none`. */
export const dietLabel = (diet: Diet, gender: 'm' | 'f') =>
	({ vegan: ['vegano', 'vegana'], vegetarian: ['vegetariano', 'vegetariana'] })[
		diet as 'vegan' | 'vegetarian'
	]?.[gender === 'm' ? 0 : 1];

export const recipeLinkLabel = 'Vai alla ricetta';
export const ingredientLinkLabel = "Vai all'ingrediente";
export const cardIndexTitle = 'Schedario';
export const openBoxLabel = 'Apri lo schedario';
export const menuLabel = 'Menu';
export const backLabel = 'Indietro';
export const closeMenuLabel = 'Chiudi il menu';
export const recipesLabel = 'Ricette';
export const ingredientsLabel = 'Ingredienti';
export const noIngredientsLabel = 'Nessun ingrediente.';
export const shoppingListLabel = 'Lista della spesa';
export const closeShoppingListLabel = 'Chiudi la lista della spesa';

export const costLabels: Record<Cost, string> = {
	low: 'Costo basso',
	medium: 'Costo medio',
	high: 'Costo alto'
};

export const allergenLabels: Record<Allergen, string> = {
	gluten: 'Glutine',
	crustaceans: 'Crostacei',
	eggs: 'Uova',
	fish: 'Pesce',
	peanuts: 'Arachidi',
	soy: 'Soia',
	milk: 'Latte',
	nuts: 'Frutta a guscio',
	celery: 'Sedano',
	mustard: 'Senape',
	sesame: 'Sesamo',
	sulphites: 'Anidride solforosa e solfiti',
	lupin: 'Lupini',
	molluscs: 'Molluschi'
};
export const noAllergensLabel = 'Nessuno';
export const unstatedAllergensLabel = 'non indicato';
export const incompleteAllergensLabel = (names: string[]) =>
	`Allergeni incompleti: non indicati per ${names.join(', ')}.`;
export const exclusiveChoiceError = (label: string) =>
	`"${label}" non si può scegliere insieme ad altri.`;

export const monthNames = [
	'gennaio',
	'febbraio',
	'marzo',
	'aprile',
	'maggio',
	'giugno',
	'luglio',
	'agosto',
	'settembre',
	'ottobre',
	'novembre',
	'dicembre'
] as const;

/** The name of a month, by its number 1-12. */
export const monthName = (month: number) => monthNames[month - 1];

// Full ICU in Node and in current browsers; an unknown region shows its code.
const regions = new Intl.DisplayNames('it', { type: 'region', fallback: 'code' });

export const countryName = (code: CountryCode) => regions.of(code) ?? code;

/** The flag emoji: the two regional-indicator symbols of the letters of the code. */
export const countryFlag = (code: CountryCode) =>
	String.fromCodePoint(...[...code].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));

export const addLabel = 'Aggiungi';
export const addQuestion = 'Cosa vuoi aggiungere?';
export const addRecipeLabel = 'Una ricetta';
export const addIngredientLabel = 'Un ingrediente';
export const addAloneNote = 'Un ingrediente si può aggiungere anche da solo, senza una ricetta.';
export const newRecipeLabel = 'Nuova ricetta';
export const editRecipeLabel = 'Modifica ricetta';
export const editIngredientLabel = 'Modifica ingrediente';
export const newIngredientLabel = 'Nuovo ingrediente';
export const previousLabel = 'Precedente';
export const nextLabel = 'Avanti';
export const skipLabel = 'Salta';
export const useTitleLabel = (title: string) => `Usa «${title}»`;
export const keepTitleLabel = (title: string) => `Tieni «${title}»`;
export const editLabel = 'Modifica';
export const deleteLabel = 'Elimina';
export const deleteQuestion = (title: string) => `Eliminare «${title}»?`;
export const irreversibleLabel = 'Non si può annullare.';
export const confirmDeleteRecipeLabel = 'Sì, elimina la ricetta';
export const confirmDeleteIngredientLabel = "Sì, elimina l'ingrediente";
export const usedIngredientWarning = (recipes: number) =>
	recipes === 1
		? 'Attenzione: 1 ricetta usa questo ingrediente e risulterà incompleta.'
		: `Attenzione: ${recipes} ricette usano questo ingrediente e risulteranno incomplete.`;
export const missingScreenTitle = 'Ingrediente mancante!';
export const missingIngredientsLabel = (names: string[]) =>
	`${names.length === 1 ? 'Manca un ingrediente' : 'Mancano degli ingredienti'}: ${names.join(', ')}.`;
export const missingMarkLabel = 'Può essere incompleto: manca un ingrediente';
export const fixLabel = 'Correggi';
export const resumeRecipeLabel = 'Riprendi la ricetta iniziata';
export const resumeIngredientLabel = "Riprendi l'ingrediente iniziato";
export const restartLabel = 'Ricomincia';
export const saveIngredientLabel = "Salva l'ingrediente";
export const summaryTitle = 'Riepilogo';
export const chooseLabel = 'Scegli…';
export const addChoiceLabel = 'Aggiungi una scelta';
export const removeChoiceLabel = (label: string) => `Togli ${label}`;
export const otherChoiceLabel = 'Altro…';
export const newEntryQuestions = {
	courses: 'Nome della nuova portata?',
	categories: 'Nome della nuova categoria?',
	units: 'Nome della nuova unità di misura?',
	tools: 'Nome del nuovo strumento?'
};
export const newEntryHint = 'Se esiste già, viene scelta quella in elenco.';
export const pluralQuestion = (name: string) => `Plurale di "${name}"?`;
export const pluralHint = 'Usato per quantità maggiori di 1. Lascia vuoto se non serve.';
export const skippedAnswer = '—';
export const progressLabel = (index: number, total: number) => `Domanda ${index} di ${total}`;
export const groupsQuestions = {
	ingredients: 'Vuoi dividere gli ingredienti in gruppi?',
	steps: 'Vuoi dividere i passaggi in gruppi?'
};
export const groupsHints = {
	ingredients: 'Ad esempio "Impasto" e "Crema". Se scegli sì, ogni ingrediente avrà un gruppo.',
	steps: 'Ad esempio "Preparazione" e "Cottura". Se scegli sì, ogni passaggio avrà un gruppo.'
};
export const yesLabel = 'Sì';
export const noLabel = 'No';
export const chooseAnswerError = 'Scegli una risposta.';
export const entryLabel = (list: string, number: number) =>
	`${list === 'steps' ? 'Passaggio' : 'Ingrediente'} ${number}`;
export const addEntryLabels = {
	ingredients: 'Aggiungi un ingrediente',
	steps: 'Aggiungi un passaggio'
};
export const emptyListLabels = {
	ingredients: 'Nessun ingrediente ancora.',
	steps: 'Nessun passaggio ancora.'
};
export const upLabel = 'Su';
export const downLabel = 'Giù';
export const removeLabel = 'Togli';
export const confirmRemoveLabel = 'Sì, togli';
export const cancelLabel = 'Annulla';
export const newMark = 'Nuovo';
export const toCompleteLabel = (question: string) => `Da completare: ${question}`;
export const completeLabel = 'Completa';
export const completeEntriesError = 'Completa le voci segnate.';
export const newIngredientNote = (name: string) =>
	`"${name}" non è tra gli ingredienti: sarà creato dopo la ricetta.`;
export const noIdError = 'Il nome non dà un id: usa almeno una lettera o una cifra.';
export const saveFailedLabel = (kind: 'recipe' | 'ingredient') =>
	kind === 'recipe' ? 'La ricetta non è stata salvata:' : "L'ingrediente non è stato salvato:";
export const invalidDraftError = 'La bozza inviata non è valida.';
export const wrongTypeError = 'Questa risposta non è del tipo giusto.';
export const textTooLongError = 'Il testo è troppo lungo.';
export const tooManyEntriesError = 'Ci sono troppe voci in questo elenco.';
export const unitWithoutQuantityError = "Senza una quantità non si può indicare l'unità di misura.";
export const newIngredientsQuestion = 'Ingredienti nuovi da creare?';
export const newIngredientsHint =
	'Gli ingredienti della ricetta che non esistono ancora: descrivili uno alla volta.';
export const doneLabel = 'Fatto';
export const createLabel = 'Crea';
export const completeNewIngredientsError = 'Completa gli ingredienti segnati.';
export const newIngredientEntryLabel = (name: string) => `Ingrediente nuovo: ${name}`;
export const saveRecipeLabel = 'Salva la ricetta';
export const saveEditLabel = 'Salva le modifiche';
export const restoredEditNote = 'Hai ripreso le modifiche non salvate.';
export const confirmCancelEditLabel = 'Sì, annulla le modifiche';
export const continueEditLabel = 'Continua a modificare';
export const cancelEditQuestion = 'Vuoi annullare le modifiche?';
export const editConflictError =
	'Nel frattempo questa ricetta è stata modificata: le tue modifiche non sono state salvate. Premi «Annulla» per ripartire dalla versione aggiornata.';
export const ingredientConflictError =
	'Nel frattempo questo ingrediente è stato modificato: le tue modifiche non sono state salvate. Premi «Annulla» per ripartire dalla versione aggiornata.';
export const photosHeading = 'Foto';
export const photosNote =
	'Le foto sono facoltative. Se ricarichi la pagina, devi sceglierle di nuovo.';
export const itemPhotoLabel = (kind: 'recipe' | 'ingredient') =>
	kind === 'recipe' ? 'Foto della ricetta' : "Foto dell'ingrediente";
export const currentPhotoLabel = 'Foto attuale';
export const photoToRemoveNote = 'La foto sarà tolta quando salvi.';
export const restorePhotoLabel = 'Rimetti';
export const newIngredientPhotoLabel = (name: string) => `Foto di "${name}"`;
export const preparingPhotoNote = 'Preparo la foto…';
export const unreadablePhotoError = "Il file non è leggibile. Scegli un'immagine JPEG, PNG o WebP.";
export const tooManyPhotosError = 'Troppe foto: al massimo 20 per volta.';
export const invalidPhotoError = (label: string) =>
	`${label}: la foto non è valida. Toglila e sceglila di nuovo.`;
export const uploadFailedError = "L'invio non è riuscito. Controlla la connessione e riprova.";
export const saveFailedError = 'Il salvataggio non è riuscito: non è stato salvato nulla. Riprova.';
export const idExistsError = (id: string) => `L'id "${id}" esiste già: scegli un altro nome.`;
export const idRepeatedError = (id: string) =>
	`L'id "${id}" è già di un'altra bozza di questa aggiunta.`;
export const nameExistsError = (name: string) =>
	`Esiste già un ingrediente di nome "${name}": scegli un altro nome.`;
export const justAddedError = (name: string) =>
	`"${name}" è appena stato aggiunto da qualcun altro: salva di nuovo per usarlo.`;
export const indexTitleError =
	'Il titolo per lo schedario non è una parte del titolo: copialo uguale.';
export const webAddressError = 'Scrivi un indirizzo che inizia con https:// o http://.';
export const indexLetterError =
	'Deve iniziare con una lettera: scrivi i numeri in lettere ("Quattro formaggi").';
export const repeatedChoiceError = 'La stessa scelta è ripetuta.';
export const noScriptNote = 'Questa pagina ha bisogno di JavaScript per rispondere alle domande.';

export const signInTitle = 'Accedi';
export const signInLabel = 'Accedi con Google';
export const signOutLabel = 'Esci';
export const accessNotConfiguredError = "L'accesso non è ancora configurato.";
/** Why a sign-in was refused, by the code in the query of the sign-in page. */
export const signInErrors = {
	google: 'Accesso non riuscito. Riprova.',
	invito: 'Per entrare serve un invito: chiedilo a chi gestisce il sito.',
	bloccato: 'Il tuo accesso è stato bloccato.'
};
export type SignInError = keyof typeof signInErrors;
export const inviteTitle = 'Invito';
export const invitedNote =
	'Hai un invito per entrare nel ricettario. Accedi con il tuo account Google per usarlo.';
export const invalidInviteError = 'Questo invito non è più valido: chiedine uno nuovo.';
export const usersLabel = 'Gestione utenti';
export const newInviteLabel = 'Nuovo invito';
export const inviteRecipientLabel = "Per chi è l'invito?";
export const createInviteLabel = "Crea l'invito";
export const inviteRecipientError = "Scrivi per chi è l'invito (al massimo 60 caratteri).";
export const inviteLinkLabel = (recipient: string) => `Link di invito per ${recipient}`;
export const inviteLinkNote =
	'Copialo adesso: non sarà più mostrato. Vale 7 giorni, per una sola persona.';
export const openInvitesLabel = 'Inviti aperti';
export const noInvitesLabel = 'Nessun invito aperto.';
export const inviteExpiryLabel = (date: string) => `Scade il ${date}`;
export const revokeLabel = 'Revoca';
export const revokeInviteLabel = (recipient: string) => `Revoca l'invito per ${recipient}`;
export const userListLabel = 'Utenti';
export const ownerLabel = 'Proprietario';
export const blockedLabel = 'Bloccato';
export const levelLabels: Record<Level, string> = {
	read: 'Solo lettura',
	add: 'Lettura e aggiunta',
	edit: 'Lettura, aggiunta e modifica'
};
export const levelOfLabel = (name: string) => `Livello di ${name}`;
export const saveLevelLabel = 'Salva';
export const saveLevelOfLabel = (name: string) => `Salva il livello di ${name}`;
export const blockLabel = 'Blocca';
export const blockUserLabel = (name: string) => `Blocca ${name}`;
export const unblockLabel = 'Sblocca';
export const unblockUserLabel = (name: string) => `Sblocca ${name}`;

export const listsLabel = 'Gestione elenchi';
export const listsTitle = 'Gestione';
export const listTitles: Record<EntrySource, string> = {
	courses: 'Portate',
	categories: 'Categorie degli ingredienti',
	units: 'Unità di misura',
	tools: 'Strumenti'
};
export const emptyEntriesLabel = 'Nessuna voce.';
/** How much an entry is used: categories by ingredients, also deleted ones, the others by recipes. */
export const usesLabel = (source: EntrySource, uses: number, deleted: number) => {
	if (!uses) return 'Non in uso';
	const [one, many] =
		source === 'categories' ? ['ingrediente', 'ingredienti'] : ['ricetta', 'ricette'];
	const some = deleted ? `, di cui ${deleted} ${deleted === 1 ? 'eliminato' : 'eliminati'}` : '';
	return `In ${uses} ${uses === 1 ? one : many}${some}`;
};
export const editEntryLabel = (name: string) => `Modifica ${name}`;
export const moveUpLabel = (name: string) => `Sposta su ${name}`;
export const moveDownLabel = (name: string) => `Sposta giù ${name}`;
export const nameLabel = 'Nome';
export const pluralLabel = 'Plurale';
export const saveEntryLabel = 'Salva';
export const equalEntryError = (name: string) =>
	`«${name}» è già in elenco: scegli un altro nome, oppure unisci le due voci.`;
export const mergeOrDeleteLabel = 'Unisci o elimina';
export const chooseReplacementLabel = (uses: string) =>
	`${uses}: scegli la voce che prende il suo posto.`;
export const replacementLabel = 'Al suo posto';
export const sameQuantitiesNote = 'Le quantità non cambiano.';
export const confirmDeleteEntryLabel = 'Sì, elimina';
export const confirmReplaceEntryLabel = 'Sì, sostituisci ed elimina';
export const onlyEntryNote =
	"È in uso ed è l'unica voce dell'elenco: per eliminarla serve un'altra voce che prenda il suo posto.";
export const noReplacementError = 'Scegli la voce che prende il suo posto.';
export const wrongReplacementError =
	"La voce scelta non è tra le altre di questo elenco: scegline un'altra.";

const longDate = new Intl.DateTimeFormat('it', { dateStyle: 'long', timeZone: 'Europe/Rome' });

/** A date as "22 dicembre 2026", in Italian time. */
export const dateLabel = (date: Date) => longDate.format(date);
