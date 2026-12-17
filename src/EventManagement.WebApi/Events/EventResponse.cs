namespace EventManagement.WebApi.Events;

using EventManagement.WebApi.Data;

/// <summary>A single event, as returned when it is read, created or updated.</summary>
internal sealed record EventResponse(
	Guid Id,
	string Title,
	string Description,
	DateTimeOffset StartsAt,
	int MaxCapacity,
	int RegisteredCount)
{
	public static EventResponse From(Event source) => new(
		source.Id,
		source.Title,
		source.Description,
		source.StartsAt,
		source.MaxCapacity,
		source.RegistrationsByEmail.Count);
}
