<script setup lang="ts">
import { FormField } from '@primevue/forms';
import Message from 'primevue/message';

defineProps<{ name: string; label: string; inputId: string; optional?: boolean }>();
</script>

<template>
	<FormField v-slot="$field" :name="name" class="flex flex-col gap-1">
		<label :for="inputId" class="font-medium">
			{{ label }} <span v-if="optional" class="font-normal text-muted-color">(optional)</span>
		</label>
		<slot />
		<Message v-if="$field?.invalid" severity="error" size="small" variant="simple">
			{{ $field.error?.message }}
		</Message>
	</FormField>
</template>
