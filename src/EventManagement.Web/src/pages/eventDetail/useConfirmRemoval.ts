import { useConfirm } from 'primevue/useconfirm';

type Removal = { header: string; message: string; buttonLabel: string; remove: () => void };

/** Asks the user to confirm before removing something. The page needs PrimeVue's ConfirmDialog to show the question. */
export const useConfirmRemoval = () => {
	const confirm = useConfirm();

	return ({ header, message, buttonLabel, remove }: Removal) =>
		confirm.require({
			header,
			message,
			acceptProps: { label: buttonLabel, severity: 'danger' },
			rejectProps: { label: 'Cancel', severity: 'secondary' },
			// So that pressing Enter too soon removes nothing
			defaultFocus: 'reject',
			accept: remove,
		});
};
