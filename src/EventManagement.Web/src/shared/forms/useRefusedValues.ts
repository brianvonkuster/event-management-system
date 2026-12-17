import type { FormResolverOptions } from '@primevue/forms';

import type { FieldErrors } from '@/http/apiErrors';

// PrimeVue types a resolver's result as any object, so these say what it really holds
type ResolverResult = { values?: unknown; errors?: Record<string, { message: string }[]> };
type Resolver = (options: FormResolverOptions) => ResolverResult | Promise<ResolverResult>;

/** Shows what the API refused next to each field, until that field's value changes. */
export const useRefusedValues = () => {
	// Not reactive, as it is only read when PrimeVue runs the resolver
	let refusedValues: { field: string; value: unknown; message: string }[] = [];

	/** Remembers what the API refused. Validate the form afterwards to show the messages. */
	const refuse = (errors: FieldErrors, values: Record<string, unknown>) => {
		refusedValues = Object.entries(errors).map(([field, message]) => ({ field, value: values[field], message }));
	};

	/** Lets the same values be sent again, for when the API may accept them by now. */
	const forgetRefusals = () => {
		refusedValues = [];
	};

	/**
	 * Adds the API's messages to those of the form's own resolver. The form is then submitted with the values exactly as
	 * typed, because the ones that yup trims and converts would no longer match what is in the fields.
	 */
	const withRefusedValues =
		(resolver: Resolver) =>
		async (options: FormResolverOptions): Promise<ResolverResult> => {
			const result = await resolver(options);
			const errors = { ...result.errors };
			for (const { field, value, message } of refusedValues) {
				// The form's own message comes first when a field has both
				if (options.values[field] === value) errors[field] ??= [{ message }];
			}

			return { values: options.values, errors };
		};

	return { refuse, forgetRefusals, withRefusedValues };
};
