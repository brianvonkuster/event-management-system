namespace EventManagement.WebApi.Events;

using EventManagement.WebApi.Data;

/// <summary>A single event, as returned when it is read, created or updated.</summary>
/// <param name="Id">The event's id.</param>
/// <param name="Title" example="Team offsite">What the event is called.</param>
/// <param name="Description" example="Bring a coat.">Empty when the event has none.</param>
/// <param name="StartsAt" example="2035-06-15T18:00:00Z">When the event starts, in UTC.</param>
/// <param name="MaxCapacity" example="25">The most people who can register.</param>
/// <param name="RegisteredCount" example="3">How many people are registered now.</param>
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
