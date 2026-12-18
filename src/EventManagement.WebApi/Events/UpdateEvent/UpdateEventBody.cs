namespace EventManagement.WebApi.Events.UpdateEvent;

/// <summary>All of an event's details, as they should be from now on.</summary>
/// <param name="Title" example="Team offsite (new date)">What the event is called.</param>
/// <param name="Description" example="Bring a coat.">Optional.</param>
/// <param name="StartsAt" example="2035-06-22T18:00:00Z">If it changes, a date and time in the future. Z means UTC.</param>
/// <param name="MaxCapacity" example="30">At least the number of people already registered.</param>
internal sealed record UpdateEventBody(string Title, string? Description, DateTimeOffset StartsAt, int MaxCapacity)
{
	// Without the spaces around it, so that the validator checks what the handler saves. Null when missing from the JSON.
	public string Title { get; } = Title?.Trim()!;

	public string? Description { get; } = Description?.Trim();
}
