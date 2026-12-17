import type { FormResolverOptions } from '@primevue/forms';

import type { FieldErrors } from '@/http/apiErrors';

type ResolverResult = { values?: unknown; errors?: Record<string, { message: string }[]> };
type Resolver = (options: FormResolverOptions) => ResolverResult | Promise<ResolverResult>;

/** Shows what the API refused next to each field, until that field's value changes. */
export const useRefusedValues = () => {
	let refusedValues: { field: string; value: unknown; message: string }[] = [];

	const refuse = (errors: FieldErrors, values: Record<string, unknown>) => {
		refusedValues = Object.entries(errors).map(([field, message]) => ({ field, value: values[field], message }));
	};

	const withRefusedValues =
		(resolver: Resolver) =>
		async (options: FormResolverOptions): Promise<ResolverResult> => {
			const result = await resolver(options);
			const errors = { ...result.errors };
			for (const { field, value, message } of refusedValues) {
				if (options.values[field] === value) errors[field] ??= [{ message }];
			}

			return { ...result, errors };
		};

	return { refuse, withRefusedValues };
};
