namespace EventManagement.WebApi.Events.CreateEvent;

/// <summary>The details of a new event.</summary>
/// <param name="Title" example="Team offsite">What the event is called.</param>
/// <param name="Description" example="Bring a coat.">Optional.</param>
/// <param name="StartsAt" example="2035-06-15T18:00:00Z">A date and time in the future. Z means UTC.</param>
/// <param name="MaxCapacity" example="25">The most people who can register.</param>
internal sealed record CreateEventRequest(string Title, string? Description, DateTimeOffset StartsAt, int MaxCapacity)
{
	// Without the spaces around it, so that the validator checks what the handler saves. Null when missing from the JSON.
	public string Title { get; } = Title?.Trim()!;

	public string? Description { get; } = Description?.Trim();
}
