namespace EventManagement.WebApi.Events.GetEvents;

/// <summary>An event in the list. It has no description, to keep the list small.</summary>
/// <param name="Id">The event's id.</param>
/// <param name="Title" example="Team offsite">What the event is called.</param>
/// <param name="StartsAt" example="2035-06-15T18:00:00Z">When the event starts, in UTC.</param>
/// <param name="MaxCapacity" example="25">The most people who can register.</param>
/// <param name="RegisteredCount" example="3">How many people are registered now.</param>
internal sealed record EventListItem(
	Guid Id,
	string Title,
	DateTimeOffset StartsAt,
	int MaxCapacity,
	int RegisteredCount);
